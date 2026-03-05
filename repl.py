import torch
from PIL import Image
from diffusers.pipelines.stable_diffusion.pipeline_stable_diffusion \
    import StableDiffusionPipeline
from viewer import show, clear

pipe = StableDiffusionPipeline.from_pretrained(
    "stable-diffusion-v1-5/stable-diffusion-v1-5",
    torch_dtype=torch.float16,
    safety_checker=None,
    requires_safety_filter=False,
).to("cuda")

prompt = "a photo of an astronaut riding a horse on mars"

def gen(p, n, l):
    return [show(pipe(p).images[0], label=l) for _ in range(n)]

