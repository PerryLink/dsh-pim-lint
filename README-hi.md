# dsh-pim-lint

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए शुद्ध स्थानीय PIM कैटलॉग CSV लिंटर — प्रकाशन से पहले आवश्यक कॉलम, डुप्लिकेट SKU, डुप्लिकेट GTIN, GS1 चेक अंक, SSCC और मूल्य सटीकता की जाँच करता है।**

![dsh-pim-lint real tool card rendered in the DeepSeek Harness Web UI](docs/assets/dsh-pim-lint-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Local read-only (R0)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **5,659** (2026-10-31 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-pim-lint); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-pim-lint` सूचीबद्ध करने या मूल्य निर्धारण से पहले PIM, ERP या स्प्रेडशीट टूल से निर्यात किए गए UTF-8 CSV उत्पाद कैटलॉग को मान्य करता है। यह आवश्यक कॉलम, डुप्लिकेट SKU, डुप्लिकेट या अमान्य GTIN और मूल्य सटीकता की जाँच करता है, तथा प्रत्येक समस्या को संरचित `SKU / field / error code` सूची के रूप में रिपोर्ट करता है।

प्लगइन चार केवल-पठन (`R0`) टूल पंजीकृत करता है — `pim_validate`, `pim_gtin_check`, `pim_gtin_structure`, और `pim_sscc_check` — जो शून्य नेटवर्क एक्सेस, शून्य मॉडल कॉल और स्रोत फ़ाइलों में शून्य बदलाव के साथ पूरी तरह स्थानीय मेमोरी में चलते हैं।

## त्वरित शुरुआत

अपने DeepSeek Harness प्रोफ़ाइल में प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <profile> add dsh-pim-lint
```

पंजीकरण सत्यापित करें और बंडल की गई सिंथेटिक क्विकस्टार्ट जाँच चलाएँ:

```bash
dsh --profile <profile> --dump-config | grep dsh-pim-lint
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-pim-lint
node samples/quickstart/run.mjs --check
```

फिर अपने DSH एजेंट से डुप्लिकेट SKU, GTIN चेक अंक और मूल्य सटीकता के लिए कैटलॉग CSV को मान्य करने के लिए कहें।

## मुख्य क्षमताएँ

- **पूर्ण-तालिका कैटलॉग सत्यापन (`pim_validate`)**: आवश्यक हेडर (`sku`, `title`, `gtin`, `price`), केस-इनसेंसिटिव डुप्लिकेट SKU, डुप्लिकेट GTIN, GTIN चेक अंक, गैर-ऋणात्मक मूल्य और 2-दशमलव सटीकता को मान्य करता है।
- **GS1 GTIN चेक-अंक सत्यापन (`pim_gtin_check`)**: GS1 3/1-भारित mod-10 चेकसम का उपयोग करके GTIN-8/12/13/14 को सत्यापित करता है, अमान्य लंबाई या गैर-संख्यात्मक वर्णों को अस्वीकार करता है।
- **GTIN-14 संरचना विश्लेषण (`pim_gtin_structure`)**: फ़ॉर्मेट, चेकसम स्थिति, पैकेजिंग संकेतक (`0` आधार इकाई, `1–8` पैकेजिंग स्तर, `9` परिवर्तनीय माप) और `variable_measure` फ़्लैग को डिकोड करता है।
- **18-अंकीय SSCC सत्यापन (`pim_sscc_check`)**: रिक्त स्थान हटाता है और फ़ॉर्मेट त्रुटियों (`E_PIM_SSCC_FORMAT`) को mod-10 चेकसम त्रुटियों (`E_PIM_SSCC_CHECKSUM`) से अलग करता है।
- **सख्त CSV सुरक्षा**: केवल-हेडर फ़ाइलों (`E_PIM_CSV_EMPTY`), अनुपस्थित आवश्यक हेडर (`E_PIM_HEADER`) और असंगत कॉलम संख्याओं (`E_PIM_CSV_ROW`) पर स्पष्ट रूप से त्रुटि उत्पन्न करता है।

## यह कैसे काम करता है

![dsh-pim-lint validation and barcode probe architecture](docs/assets/dsh-pim-lint-flow-v5-light.svg)

1. **चैनल A (कैटलॉग CSV सत्यापन)**: 4-फ़ील्ड × 7-नियम मैट्रिक्स के विरुद्ध प्रत्येक पंक्ति का मूल्यांकन करने से पहले CSV संरचनात्मक सुरक्षा चलाता है, और पंक्ति संख्या तथा `issues[]` लौटाता है।
2. **चैनल B (एकल-कोड जाँच)**: फ़ॉर्मेट, संरचना और GS1 mod-10 चेक अंकों के लिए स्टैंडअलोन GTIN और 18-अंकीय SSCC को मान्य करता है।
3. **इन-मेमोरी केवल-पठन आउटपुट**: अस्थायी फ़ाइलें लिखे बिना या `$DSH_HOME` को छुए बिना सीधे एजेंट को निष्कर्ष लौटाता है।

![dsh-pim-lint quickstart real CLI output](docs/assets/quickstart.png)

## कमांड, टूल और UI

`dsh-pim-lint` चार केवल-पठन (`R0`) एजेंट टूल पंजीकृत करता है (कोई स्टैंडअलोन स्लैश कमांड या Web UI पैनल नहीं):

| टूल | आवश्यक पैरामीटर | जोखिम | उद्देश्य |
| --- | --- | --- | --- |
| `pim_validate` | `csv_text` | R0 | `sku,title,gtin,price` CSV पंक्तियों को मान्य करें और समस्या सूची लौटाएँ |
| `pim_gtin_check` | `gtin` | R0 | GTIN-8/12/13/14 चेक अंक सत्यापित करें |
| `pim_gtin_structure` | `gtin` | R0 | GTIN फ़ॉर्मेट, पैकेजिंग संकेतक और परिवर्तनीय-माप फ़्लैग डिकोड करें |
| `pim_sscc_check` | `sscc` | R0 | 18-अंकीय SSCC फ़ॉर्मेट और mod-10 चेक अंक मान्य करें |

पूर्ण पैरामीटर विवरण और सभी 12 त्रुटि कोड [docs/configuration.md](docs/configuration.md) में प्रलेखित हैं।

## कॉन्फ़िगरेशन

`dsh-pim-lint` में कोई Schemastery प्लगइन कॉन्फ़िगरेशन कुंजी नहीं है; `cordis.patch.yml` एक एकल प्लगइन पंक्ति जोड़ता है, और सभी इनपुट प्रति टूल कॉल पास किए जाते हैं। पूर्ण संदर्भ के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **केवल-पठन (`R0`), शून्य दुष्प्रभाव**: कभी `$DSH_HOME` में नहीं लिखता, कभी अस्थायी फ़ाइलें नहीं बनाता, कभी स्रोत CSV संशोधित नहीं करता, और शून्य नेटवर्क अनुरोध करता है।
- **अनुशंसित तालिका आकार**: व्यक्तिगत CSV पेलोड को `5 MB` (~20,000 पंक्तियाँ) या उससे कम रखें; बड़े कैटलॉग को श्रेणी या ब्रांड के अनुसार विभाजित करें।
- **दायरा सीमा**: केवल स्थानीय कैटलॉग डेटा और GS1 बारकोड को मान्य करता है; ERP/मार्केटप्लेस API से नहीं जुड़ता और न ही आधिकारिक GS1 पंजीकरण का स्थान लेता है।
- **अल्फ़ा सत्यापन**: सार्वजनिक/सिंथेटिक फ़िक्स्चर (`pnpm gate` और `ACCEPTANCE.csv`) के साथ सत्यापित।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **इनपुट एन्कोडिंग**: UTF-8 CSV (BOM के साथ या बिना)

## एक्सटेंशन और उन्नत उपयोग

- **त्रुटि कोड समस्या निवारण**: CSV-स्तरीय त्रुटियों पर लक्षण/कारण/कार्रवाई मार्गदर्शन के लिए [TROUBLESHOOTING.md](TROUBLESHOOTING.md) देखें।
- **स्वीकृति गेट पुनः चलाना**: लिंट, टाइपचेक, यूनिट टेस्ट और `ACCEPTANCE.csv` हैश सत्यापित करने के लिए स्थानीय रूप से `pnpm run check` या `pnpm gate` चलाएँ।

## अक्सर पूछे जाने वाले प्रश्न

**क्या मुझे अपने CSV से `sku,title,gtin,price` के अलावा अतिरिक्त कॉलम हटाने होंगे?**
नहीं। हेडर मिलान केस-इनसेंसिटिव है, अतिरिक्त कॉलम अनुमत हैं, और `gtin` सेल खाली हो सकते हैं।

**क्या `dsh-pim-lint` त्रुटियाँ ठीक करने के लिए मेरा CSV स्वचालित रूप से संपादित करेगा?**
नहीं। चारों टूल सख्ती से केवल-पठन (`R0`) हैं और स्रोत फ़ाइलों को बदले बिना संरचित समस्या रिपोर्ट लौटाते हैं।

**GTIN-14 में पहला अंक क्या दर्शाता है?**
GS1 नियमों के अनुसार, प्रारंभिक पैकेजिंग संकेतक आधार इकाई के लिए `0`, पैकेजिंग स्तरों के लिए `1–8`, और परिवर्तनीय-माप आइटम के लिए `9` होता है — जिसे सीधे `pim_gtin_structure` द्वारा डिकोड किया जाता है।

## इकोसिस्टम और अंतरसंचालनीयता

`dsh-pim-lint` PerryLink DeepSeek Harness प्लगइन परिवार का हिस्सा है और अन्य केवल-पठन QA तथा कैटलॉग-जाँच प्लगइन्स के साथ जुड़ता है। पूर्ण PerryLink प्लगइन कैटलॉग के लिए [docs/family.md](docs/family.md) देखें।

## विकास और लाइसेंस

```bash
pnpm install --frozen-lockfile
pnpm run check
```

[Apache-2.0](LICENSE) लाइसेंस के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
