import { createFFmpeg } from "https://unpkg.com/@ffmpeg/ffmpeg@0.12.10/dist/ffmpeg.min.js";

const ffmpeg = createFFmpeg({
  log: true,
  corePath: "https://unpkg.com/@ffmpeg/core@0.12.10/dist/ffmpeg-core.js",
});

const fileInput = document.getElementById("fileInput");
const processBtn = document.getElementById("processBtn");
const progress = document.getElementById("progress");
const preview = document.getElementById("preview");
const audioPreview = document.getElementById("audioPreview");

processBtn.onclick = async () => {
  const file = fileInput.files[0];
  if (!file) return alert("Pilih file video/audio dulu!");
  
  progress.classList.remove("hidden");
  processBtn.disabled = true;

  await ffmpeg.load();
  ffmpeg.FS("writeFile", file.name, await fetchFile(file));

  const ext = file.name.split(".").pop();
  const output = ext === "mp3" || ext === "wav" 
    ? "output.mp3"
    : "output.mp4";

  const args = ext === "mp3" || ext === "wav"
    ? ["-i", file.name, "-filter_complex", "afade=t=in:st=0:d=2,afade=t=out:st=2:d=2,aloop=loop=-1:size=2e+09", "-b:a", "320k", output]
    : ["-i", file.name, "-vf", "scale=1280:720,fps=60,format=yuv420p", "-b:v", "6M", "-loop", "1", output];

  await ffmpeg.run(...args);
  const data = ffmpeg.FS("readFile", output);
  const url = URL.createObjectURL(new Blob([data.buffer], { type: ext === "mp3" ? "audio/mp3" : "video/mp4" }));

  progress.classList.add("hidden");
  processBtn.disabled = false;

  if (ext === "mp3" || ext === "wav") {
    audioPreview.src = url;
    audioPreview.classList.remove("hidden");
  } else {
    preview.src = url;
    preview.classList.remove("hidden");
  }
};