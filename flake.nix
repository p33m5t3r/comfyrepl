{
  description = "Simple Python development environment";
  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
  };
  outputs = { self, nixpkgs }:
    let
      system = "x86_64-linux";
      pkgs = import nixpkgs { 
        inherit system;
        config.allowUnfree = true;
      };
      py = pkgs.python312Packages;
    in
    {
      devShells.${system}.default = pkgs.mkShell {
        buildInputs = with pkgs; [
          # Python core
          python312
          uv
          py.ipython
          py.python-lsp-server
          
          # CUDA/NVIDIA
          cudatoolkit
          # pip install torch torchvision torchaudio --extra-index-url https://download.pytorch.org/whl/cu128
          
          # Additional CUDA packages that torch might need
          cudaPackages.cuda_cudart
          cudaPackages.cuda_nvcc
          cudaPackages.cuda_nvrtc
          cudaPackages.cudnn
          
          # System libs
          stdenv.cc.cc
          zlib
          pkg-config
          cmake
          ffmpeg_6  # for torchvision
        ];
        
        shellHook = ''
          export CUDA_PATH=${pkgs.cudatoolkit}
          export LD_LIBRARY_PATH=/run/opengl-driver/lib:${pkgs.stdenv.cc.cc.lib}/lib:${pkgs.cudaPackages.cuda_cudart}/lib:${pkgs.cudaPackages.cudnn}/lib:${pkgs.ffmpeg_6}/lib:${pkgs.zlib}/lib
          export EXTRA_LDFLAGS="-L/lib -L/run/opengl-driver/lib"
          export EXTRA_CCFLAGS="-I/usr/include"
          
          # Additional CUDA env vars that torch might look for
          export CUDA_HOME=${pkgs.cudatoolkit}
          export CUDA_ROOT=${pkgs.cudatoolkit}
          export CUDNN_PATH=${pkgs.cudaPackages.cudnn}

          # triton
          export TRITON_LIBCUDA_PATH="/run/opengl-driver/lib/libcuda.so"
          export TRITON_LIBDEVICE_PATH="${pkgs.cudatoolkit}/nvvm/libdevice"
        '';
      };
    };
}
