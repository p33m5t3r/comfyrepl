"""Real-time image viewer.

Server: python viewer.py
Client: from viewer import show, clear
"""

import base64
import io
import pathlib

PORT = 8765
URL = f"http://127.0.0.1:{PORT}"

# ---------------------------------------------------------------------------
# Client (used from the REPL)
# ---------------------------------------------------------------------------

def _pil_to_base64(img) -> str:
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return base64.b64encode(buf.getvalue()).decode("ascii")


def _to_pil(img):
    from PIL import Image

    if isinstance(img, Image.Image):
        return img

    try:
        import torch
        if isinstance(img, torch.Tensor):
            t = img.detach().cpu()
            if t.ndim == 4:
                t = t[0]
            if t.ndim == 3 and t.shape[0] in (1, 3, 4):
                t = t.permute(1, 2, 0)
            if t.dtype == torch.float16 or t.dtype == torch.bfloat16:
                t = t.float()
            if t.max() <= 1.0:
                t = (t * 255).clamp(0, 255)
            return Image.fromarray(t.byte().numpy())
    except ImportError:
        pass

    raise TypeError(f"Cannot convert {type(img)} to PIL Image")


def show(images, label: str | None = None):
    """Send image(s) to the viewer via HTTP POST.

    Args:
        images: PIL Image, torch Tensor, or a list of either.
        label: Optional label displayed under the image.
    """
    import requests

    if not isinstance(images, (list, tuple)):
        images = [images]

    entries = []
    for i, img in enumerate(images):
        pil = _to_pil(img)
        b64 = _pil_to_base64(pil)
        entry_label = f"{label} [{i}]" if label and len(images) > 1 else label
        entries.append({"data": b64, "label": entry_label})

    print(f"show: sending {len(entries)} image(s)...")
    try:
        r = requests.post(f"{URL}/api/show", json={"images": entries, "name": label}, timeout=5)
        if r.ok:
            print(f"show: ok ({r.status_code})")
        else:
            print(f"show: server returned {r.status_code} — {r.reason}")
    except requests.ConnectionError:
        print(f"show: could not connect to {URL} — is `python viewer.py` running?")
    except Exception as e:
        print(f"show: error — {e}")


def clear():
    """Clear all images from the viewer."""
    import requests
    try:
        requests.post(f"{URL}/api/clear", timeout=5)
    except requests.ConnectionError:
        print(f"viewer: could not connect to {URL} — is `python viewer.py` running?")


# ---------------------------------------------------------------------------
# Server (run with: python viewer.py)
# ---------------------------------------------------------------------------

def _run_server():
    from aiohttp import web

    clients: set[web.WebSocketResponse] = set()
    history: list[dict] = []  # list of batch dicts {batchId, images}
    batch_counter = 0

    dist_path = pathlib.Path(__file__).parent / "viewer" / "dist"

    async def handle_index(_request):
        index = dist_path / "index.html"
        if index.exists():
            return web.FileResponse(index)
        return web.Response(
            text="<pre>viewer/dist not found — run: cd viewer && npm run build</pre>",
            content_type="text/html",
        )

    async def handle_ws(request):
        ws = web.WebSocketResponse()
        await ws.prepare(request)
        clients.add(ws)
        print(f"ws: browser connected ({len(clients)} client(s))")
        if history:
            await ws.send_json({"type": "history", "batches": history})
        try:
            async for _ in ws:
                pass
        finally:
            clients.discard(ws)
            print(f"ws: browser disconnected ({len(clients)} client(s))")
        return ws

    async def broadcast(msg: dict):
        dead = set()
        for ws in clients:
            try:
                await ws.send_json(msg)
            except Exception:
                dead.add(ws)
        if dead:
            clients.difference_update(dead)
            print(f"broadcast: removed {len(dead)} dead client(s)")

    batch_names: dict[str, str] = {}  # name -> batchId

    async def handle_show(request):
        nonlocal batch_counter
        data = await request.json()
        entries = data.get("images", [])
        name = data.get("name")

        # If a name is provided and we've seen it before, append to that batch
        if name and name in batch_names:
            batch_id = batch_names[name]
            for b in history:
                if b["batchId"] == batch_id:
                    b["images"].extend(entries)
                    break
            print(f"api/show: appending {len(entries)} image(s) to batch {batch_id} ({name!r}), broadcasting to {len(clients)} client(s)")
            await broadcast({"type": "append", "batchId": batch_id, "images": entries})
        else:
            batch_counter += 1
            batch_id = str(batch_counter)
            if name:
                batch_names[name] = batch_id
            batch = {"batchId": batch_id, "images": entries, "name": name}
            print(f"api/show: batch {batch_id} with {len(entries)} image(s), broadcasting to {len(clients)} client(s)")
            history.append(batch)
            await broadcast({"type": "batch", **batch})

        return web.json_response({"ok": True})

    async def handle_clear(_request):
        nonlocal batch_counter
        history.clear()
        batch_counter = 0
        batch_names.clear()
        await broadcast({"type": "clear"})
        return web.json_response({"ok": True})

    app = web.Application(client_max_size=100 * 1024 * 1024)  # 100MB
    app.router.add_get("/ws", handle_ws)
    app.router.add_post("/api/show", handle_show)
    app.router.add_post("/api/clear", handle_clear)

    # Serve static files from viewer/dist, with index.html fallback for SPA
    if dist_path.exists():
        app.router.add_static("/assets", dist_path / "assets")
    app.router.add_get("/{path:.*}", handle_index)

    print(f"viewer running at {URL}")
    web.run_app(app, host="127.0.0.1", port=PORT, print=None)


if __name__ == "__main__":
    _run_server()
