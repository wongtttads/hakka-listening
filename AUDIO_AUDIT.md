# Four Counties Hakka listening audio

**Credit to display** — 客家委員會・哈客網路學院，115 年度客語能力認證基礎級暨初級詞彙音檔（四縣腔）。本教材节选完整词句，调整响度并转码，另配普通话释义与听力提示。

## Provenance and limits

All 97 clips come from 42 tracks in the Taiwan Hakka Affairs Council’s [official Sixian download](https://elearning.hakka.gov.tw/hakka/download-files), [766.zip](https://elearning.hakka.gov.tw/hakka/files/downloads/766.zip). Archive SHA-256 was `b1f71760b92fcbd07283ddd6b4f8dc93dd58c8b1081fd06076009ac8ee1c99e4`. Each input track was matched byte for byte against its ZIP member. Locate each by `01 四縣腔/01詞彙/第…單元 …/01基礎級/{sourceTrack}`. Each item records the original second range, [761.ods](https://elearning.hakka.gov.tw/hakka/files/downloads/761.ods) entry number and output digest. Example romanizations are editorial citation-tone transcriptions informed by the Council's [additional vocabulary](https://elearning.hakka.gov.tw/hakka/files/downloads/762.ods) and the Ministry’s [Sixian dictionary](https://hakkadict.moe.edu.tw/resource_download/). Connected speech may differ. No separate native reviewer checked the annotations.

The [book’s final credits](https://elearning.hakka.gov.tw/hakka/files/downloads/764.pdf) name 22 recording contributors under 錄音 and list 錄音督導. All selections were heard and checked against their entries, including variant readings, audible breaths and changes of reader. These are human instructional readings. No generated speech, fallback voices, music, word splicing or speed changes are in the files. **The credits do not map individual clips to readers or certify each reader’s first language.** An absolute per-speaker native-language guarantee remains unverified.

The [academy’s open data notice](https://elearning.hakka.gov.tw/hakka/mooc/privacy.php#open-data) lists [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) with exceptions for specifically restricted works and third-party rights. The separately distributed printed book specifies BY-NC-ND. No separate restriction was found inside the audio ZIP. The distinction matters for reuse. Confirm with the Council whether the book’s restriction covers these extracts before public deployment. Preserve the credit, links and modification notice. No blanket relicensing is asserted.

## Coverage

| ID | Topic | Clips |
|---|---|---:|
| s01 | 身体不舒服与看病 | 8 |
| s02 | 寒暄与认识朋友 | 8 |
| s03 | 吃饭与点菜 | 8 |
| s04 | 家人和家里事 | 8 |
| s05 | 购物与数量 | 8 |
| s06 | 问路与出行 | 8 |
| s07 | 天气与穿衣 | 8 |
| s08 | 提醒、求助与回应 | 8 |
| s09 | 时间与安排 | 9 |
| s10 | 高频核心词入耳包 | 24 |

71 standalone examples, two dialogue turns and 24 words. The arrival question and answer are an editorial pairing of two separate recordings. A and B designate practice roles. Eight primer tips accompany the set.

## Integrity

FFmpeg extracted complete utterances with short margins, applied `loudnorm=I=-18:TP=-2:LRA=7` and encoded 64 kbps mono MP3. The verifier checks the manifest and digests, probes every stream, decodes through the end and requires mean volume above −40 dBFS. These checks establish file integrity only.

```text
$ python3 scripts/verify_audio.py
PASS 97 items | 10 scenarios | 8 primer tips
s01=8 s02=8 s03=8 s04=8 s05=8 s06=8 s07=8 s08=8 s09=9 s10=24
PASS schema, unique SHA-256, local files, MP3 24000 Hz mono, full decode
Duration 217.530 s (0.750–4.040 s)
Mean volume -22.4 to -17.9 dBFS | 1,813,544 bytes
```
