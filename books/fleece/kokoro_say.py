"""Say one line with Kokoro-82M (kokoro-onnx) and write a WAV. Used by make-voices.js.
   python kokoro_say.py <voice> <speed> <out.wav> <words...>
   The model lives in $KOKORO_DIR (default ~/.local/share/kokoro-tts): kokoro-v1.0.onnx and voices-v1.0.bin from
   github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0, run with that folder's .venv (kokoro-onnx, soundfile)."""
import os, sys
import soundfile as sf
from kokoro_onnx import Kokoro

d = os.path.expanduser(os.environ.get('KOKORO_DIR', '~/.local/share/kokoro-tts'))
voice, speed, out, words = sys.argv[1], float(sys.argv[2]), sys.argv[3], ' '.join(sys.argv[4:])
samples, rate = Kokoro(os.path.join(d, 'kokoro-v1.0.onnx'), os.path.join(d, 'voices-v1.0.bin')).create(words, voice=voice, speed=speed, lang='en-us')
sf.write(out, samples, rate)
