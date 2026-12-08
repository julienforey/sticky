"""Generate APPROXIMATE Hakka sounds with the Meta MMS "hak" model.

WARNING: the model speaks a generic (most likely Taiwanese, Sixian-type)
Hakka, not Singkawang Hakka. Its input is Pha'k-fa-su romanization with
tone marks. The sounds are a fallback only: a real recording replaces them.
Model: facebook/mms-tts-hak, licence CC-BY-NC 4.0 (non-commercial use only).

Needs: torch (CPU), transformers, scipy. Run from the repo root:
    python tools/hakka_ai_tts.py
then:
    python tools/update_audio_list.py
"""
import pathlib

import numpy as np
import scipy.io.wavfile
import torch
from transformers import AutoTokenizer, VitsModel

# slug -> Pha'k-fa-su text (Taiwanese Sixian forms, lower case, no punctuation)
PFS = {
    "salut-bonjour-salut": "ngì hó",
    "salut-merci": "tô-chhia",
    "salut-tu-as-mange-salutation": "ngì sṳ̍t fan màng",
    "pron-je-moi": "ngài",
    "nomb-trois-3": "sâm",
}

OUT = pathlib.Path(__file__).resolve().parent.parent / "audio" / "hk-ai"
SEED = 1234
SPEAKING_RATE = 0.85  # a little slower, for learners


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    tok = AutoTokenizer.from_pretrained("facebook/mms-tts-hak")
    model = VitsModel.from_pretrained("facebook/mms-tts-hak")
    model.speaking_rate = SPEAKING_RATE
    vocab = tok.get_vocab()
    for slug, text in PFS.items():
        unknown = sorted({ch for ch in text if ch not in vocab})
        if unknown:
            print(f"! {slug}: characters not in the model vocabulary: {unknown}")
        torch.manual_seed(SEED)
        inputs = tok(text, return_tensors="pt")
        with torch.no_grad():
            wave = model(**inputs).waveform[0].numpy()
        # trim silence at both ends, then add 0.1 s of silence before and after
        loud = np.where(np.abs(wave) > 0.02)[0]
        if loud.size:
            wave = wave[max(0, loud[0] - 800): loud[-1] + 800]
        rate = model.config.sampling_rate
        pad = np.zeros(int(0.1 * rate), dtype=wave.dtype)
        wave = np.concatenate([pad, wave, pad])
        pcm = (np.clip(wave / max(1e-6, np.abs(wave).max()) * 0.9, -1, 1) * 32767).astype(np.int16)
        path = OUT / f"{slug}.wav"
        scipy.io.wavfile.write(path, rate, pcm)
        print(f"{slug}: '{text}' -> {path.name} ({len(pcm) / rate:.1f} s, {path.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
