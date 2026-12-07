<p align="center"><img src="assets/readme-header.png" alt="Style Copy: the style you saw on social media, on your own video. One ready package." width="100%"></p>

# Style Copy 🎬

**English** · [Azərbaycanca](#azərbaycanca) · 🌐 **[Website: examples & install](https://nasirmustafayev.github.io/style-copy/)**

**The style you saw on social media, on your own video. In one ready package.**

You *could* hand any social video to an AI chat and ask for the same edit, but getting there takes hours of prompting, setting up several AI and video tools, and fine-tuning the result again and again. Style Copy is that whole job already done and packaged:

- ✅ **No editing software:** you never open a video editor.
- ✅ **No hours of prompting:** one short message with the link and your video.
- ✅ **No tools to set up yourself:** transcription, background cutout, motion graphics, 3D, music and rendering come in the package and install themselves after asking you once.

Give it the link to an Instagram, TikTok or YouTube video and your own clip. Style Copy measures that video frame by frame (cuts, camera moves, transitions, text animation, motion graphics, 3D elements, background, sound), shows you a plan, and after you approve rebuilds that style on your footage. It can also make a faceless motion-graphics video from a topic you describe.

## 💻 Minimum system requirements

Everything runs on your own computer, so the computer matters: the stronger it is, the faster your video is ready.

| | Minimum | Recommended |
|---|---|---|
| **Computer** | Mac with Apple Silicon (M1 or newer), or Windows 10/11 64-bit | Mac with M1 Pro or stronger |
| **Memory (RAM)** | 8 GB | 16 GB or more |
| **Free disk space** | 10 GB | 20 GB (tools take ~5 GB, the rest is for your videos) |
| **Graphics card (GPU)** | Not required: without one it runs on the processor, but slower | **Windows: an NVIDIA GPU with CUDA** (RTX, 4 GB+ video memory). Background cutout and transcription run on it and get much faster. AMD/Intel GPUs on Windows help a little. On Mac the M chip does this work |
| **Account** | A paid Claude plan (with Claude Code) | |
| **Internet** | Needed for the first setup (~5 GB download) and to fetch reference videos | |

Tested on a MacBook Pro M1 Pro with 16 GB RAM. Windows (including NVIDIA/CUDA), Linux and Intel Macs are **not tested yet** (Intel Macs will be slower). Optional extras: Blender for 3D (~1 GB more), the AI voice enhancer (~1.5 GB more).

## 🚀 Install (3 ways)

### 1️⃣ Give your AI the GitHub link (easiest)

Nothing to download. Paste this into Claude Code (or another AI agent):

> Install the skill from this GitHub repo for me: https://github.com/NasirMustafayev/style-copy — the skill is in the `plugins/style-copy/skills/style-copy` folder; copy it into your skills folder (`~/.claude/skills/style-copy` for Claude Code), read SKILL.md and install anything missing. Ask me before downloading anything.

Say **"Yes"** when it asks for permission.

### 2️⃣ Download the ZIP

1. Download [**style-copy.zip**](https://github.com/NasirMustafayev/style-copy/releases/latest/download/style-copy.zip) (always the latest version; also on the [Releases](https://github.com/NasirMustafayev/style-copy/releases/latest) page).
2. Drag the file into the Claude Code (or other AI agent) chat.
3. Write: *"Install this skill for me. Download anything missing yourself."*
4. Say **"Yes"** when it asks for permission.

**Updating (1 and 2):** tell your AI: *"Update the style-copy skill to the latest version on GitHub."*

### 3️⃣ Claude Code plugin commands

This repo is its own Claude Code plugin source. It is not in the official Claude directory yet, but these commands install it straight from GitHub:

```
/plugin marketplace add NasirMustafayev/style-copy
/plugin install style-copy@style-copy
```

To update: `/plugin update style-copy@style-copy`

<p align="center"><img src="assets/readme-how-it-works.png" alt="1. A link you like, 2. Your video or topic, 3. Plan, then the edit" width="100%"></p>

## ✨ Use it

> /style-copy (link to the video you like) (your video)

Or in plain words: *"Edit my video like this reel."* You can add several references, several clips, an audio file, product photos and your own wishes ("warmer colours", "no emoji").

Step-by-step guide (Azerbaijani): [**TELIMAT.md**](TELIMAT.md)

## 🧊 3D effects (optional)

If the video you like has 3D elements, Style Copy recommends the free **Blender** app for a better result. **It's your choice:** say yes and it helps you install it; say no and it continues with a simpler version. Blender is a large download and 3D rendering takes longer.

## 🤖 Other AI agents (untested)

Style Copy uses the open [Agent Skills](https://agentskills.io/) (`SKILL.md`) format. It has only been used with **Claude Code**. It may work in other agents such as Codex, Cursor, Gemini CLI or GitHub Copilot, but **this is untested**.

The agent must be able to:

- run programs on your computer
- look at images (frames taken from the video)
- write and fix code
- download the tools it needs from the internet

A plain web or phone chat will most likely not be enough. The computer still needs to meet the [system requirements](#-minimum-system-requirements).

**To install:** use way 1 (GitHub link) or way 2 (ZIP file) above.

If the `/style-copy` command doesn't work, say it in plain words: *"Use the style-copy skill to apply the style of the video at this link to my video."*

Result quality can vary with the AI model you use.

## Current status

| System | Status |
|---|---|
| Mac | Tool setup and a test video checked |
| Windows | **Not tested yet** |
| Linux | **Not tested yet** |

Some effects come out exact, others as a close version. If you find a problem, report it in [Issues](../../issues).

## Rules

- Copy the **style** only. Don't use someone else's footage, logo or music.
- Follow the rules of the platform you download a video from.
- Don't post your private videos or personal data in Issues.

## License

The skill's own code is shared under the [MIT license](LICENSE). Tools installed during setup have **their own licenses** ([list](plugins/style-copy/skills/style-copy/THIRD_PARTY.md)). For example, Remotion is free for individuals and companies of up to 3 people and paid for larger companies; the person cutout model (Robust Video Matting) is GPL-3.0. Check the current terms before use.

---

## Azərbaycanca

<p align="center"><img src="assets/style-copy-icon.svg" alt="Style Copy loqosu" width="96"></p>

[English](#style-copy-) · **Azərbaycanca** · 🌐 **[Sayt: nümunələr və quraşdırma](https://nasirmustafayev.github.io/style-copy/)**

**Sosial mediada gördüyün stil, öz videonda. Hazır bir paketdə.**

İstənilən videonu adi AI söhbətinə verib eyni montajı istəyə bilərsən, amma ora çatmaq üçün saatlarla prompt yazmalı, bir neçə AI və video alətini qurmalı, nəticəni təkrar-təkrar düzəltməli olursan. Style Copy bu işin hamısının hazır paketidir:

- ✅ **Montaj proqramı lazım deyil:** heç bir video redaktoru açmırsan.
- ✅ **Saatlarla prompt yazmaq lazım deyil:** link və videonla bir qısa mesaj kifayətdir.
- ✅ **Alətləri ayrıca qurmaq lazım deyil:** transkripsiya, fondan kəsmə, motion qrafika, 3D, musiqi və render alətləri paketin içindədir, bir dəfə icazə alıb özü quraşdırır.

Instagram, TikTok və ya YouTube videosunun linkini və öz videonu verirsən. Style Copy həmin videonu kadr-kadr ölçür (kəsmələr, kamera hərəkətləri, keçidlər, yazı animasiyası, motion qrafika, 3D elementlər, fon, səs), sənə plan göstərir və təsdiqindən sonra o stili sənin görüntündə yenidən qurur. Mövzunu yazsan, üzsüz motion qrafika videosu da hazırlaya bilər.

### 💻 Minimal sistem tələbləri

Hər şey sənin kompüterində işləyir, ona görə kompüter önəmlidir: nə qədər güclü olsa, video o qədər tez hazır olur.

| | Minimum | Tövsiyə |
|---|---|---|
| **Kompüter** | Apple Silicon çipli Mac (M1 və ya yeni) və ya Windows 10/11 64-bit | M1 Pro və ya daha güclü Mac |
| **Yaddaş (RAM)** | 8 GB | 16 GB və ya çox |
| **Boş yer** | 10 GB | 20 GB (alətlər ~5 GB, qalanı videoların üçün) |
| **Qrafik kart (GPU)** | Məcburi deyil: olmasa, prosessorda işləyir, amma daha yavaş | **Windows: CUDA dəstəkli NVIDIA GPU** (RTX, 4 GB+ video yaddaş). Fondan kəsmə və transkripsiya onda işləyir və xeyli sürətlənir. Windows-da AMD/Intel GPU bir az kömək edir. Mac-də bu işi M çipi görür |
| **Hesab** | Claude-un ödənişli planı (Claude Code ilə) | |
| **İnternet** | İlk quraşdırma (~5 GB yükləmə) və reference videoları yükləmək üçün | |

MacBook Pro M1 Pro, 16 GB RAM üzərində yoxlanılıb. Windows (NVIDIA/CUDA daxil), Linux və Intel Mac **hələ yoxlanılmayıb** (Intel Mac-də daha yavaş olacaq). İstəyə görə əlavələr: 3D üçün Blender (+~1 GB), AI səs təmizləyici (+~1,5 GB).

### 🚀 Quraşdır (3 üsul)

#### 1️⃣ GitHub linkini AI-a ver (ən asan)

Heç nə yükləmədən, Claude Code-a (və ya başqa AI agentinə) sadəcə bunu yaz:

> Bu GitHub repodakı skili mənim üçün quraşdır: https://github.com/NasirMustafayev/style-copy — skil `plugins/style-copy/skills/style-copy` qovluğundadır, onu öz skillər qovluğuna köçür (Claude Code üçün `~/.claude/skills/style-copy`), SKILL.md faylını oxu və çatışmayan hər şeyi yüklə. Nəsə yükləməzdən əvvəl məndən icazə istə.

İcazə istəyəndə **"Bəli"** yaz.

#### 2️⃣ ZIP faylını yüklə

1. Yüklə: [**style-copy.zip**](https://github.com/NasirMustafayev/style-copy/releases/latest/download/style-copy.zip) (həmişə ən son versiya, [Releases](https://github.com/NasirMustafayev/style-copy/releases/latest) səhifəsində də var).
2. Faylı Claude Code (və ya başqa AI agent) söhbətinə sürüşdürüb at.
3. Yaz: *"Bu skili mənim üçün quraşdır. Çatışmayan hər şeyi özün yüklə."*
4. İcazə istəyəndə **"Bəli"** yaz.

**Yeniləmək (1 və 2):** AI-a yaz: *"style-copy skilini GitHub-dakı son versiyaya yenilə."*

#### 3️⃣ Claude Code plugin əmrləri

Bu repo özü Claude Code üçün plugin mənbəyidir (rəsmi Claude kataloqunda hələ yoxdur, amma bu əmrlər birbaşa GitHub-dan işləyir):

```
/plugin marketplace add NasirMustafayev/style-copy
/plugin install style-copy@style-copy
```

Yeniləmək üçün: `/plugin update style-copy@style-copy`

### ✨ İstifadə et

> /style-copy (bəyəndiyin videonun linki) (öz videonun adı)

Ətraflı izah: [**Quraşdırma təlimatı**](TELIMAT.md)

### 🧊 3D effektlər (istəyə görə)

Bəyəndiyin videoda 3D elementlər varsa, Style Copy daha yaxşı nəticə üçün pulsuz **Blender** proqramını tövsiyə edir. **Seçim sənindir:** razılaşsan, quraşdırmağa kömək edir; imtina etsən, daha sadə variantla davam edir. Blender böyük yükləmədir və 3D render daha çox vaxt aparır.

### 🤖 Başqa AI agentləri (yoxlanılmayıb)

Style Copy açıq [Agent Skills](https://agentskills.io/) (`SKILL.md`) formatındadır. Skil yalnız **Claude Code** ilə istifadə olunub. Codex, Cursor, Gemini CLI və ya GitHub Copilot kimi başqa agentlərdə də işləyə bilər, amma **bu hələ yoxlanılmayıb**.

Agent bunları bacarmalıdır:

- sənin kompüterində proqram işə salmaq
- şəkillərə baxmaq (videodan çıxarılan kadrlar)
- kod yazmaq və düzəltmək
- internetdən lazımi alətləri yükləmək

Adi veb və ya telefon söhbəti çox güman ki, kifayət etməyəcək. Kompüter yenə də [sistem tələblərinə](#-minimal-sistem-tələbləri) cavab verməlidir.

**Quraşdırmaq üçün:** yuxarıdakı 1-ci (GitHub linki) və ya 2-ci (ZIP faylı) üsuldan istifadə et.

`/style-copy` əmri işləməsə, adi sözlərlə yaz: *"style-copy skilindən istifadə edib bu linkdəki videonun stilini mənim videoma tətbiq et."*

Nəticənin keyfiyyəti istifadə etdiyin süni intellekt modelindən asılı olaraq fərqlənə bilər.

### Hazırkı vəziyyət

| Sistem | Vəziyyət |
|---|---|
| Mac | Alətlərin quraşdırılması və test videosu yoxlanılıb |
| Windows | **Hələ yoxlanılmayıb** |
| Linux | **Hələ yoxlanılmayıb** |

Bəzi effektlər eynilə, bəziləri isə yaxın variantda alınır. Problem görsən, [Issues](../../issues) bölməsində yaz.

### Qaydalar

- Yalnız **stili** köçür. Başqasının videosunu, loqosunu və ya musiqisini istifadə etmə.
- Video yükləyəndə həmin platformanın qaydalarına riayət et.
- Şəxsi video və məlumatlarını Issues bölməsinə yerləşdirmə.

### Lisenziya

Skilin öz kodu [MIT lisenziyası](LICENSE) ilə paylaşılır. Quraşdırma zamanı yüklənən alətlərin **öz lisenziyaları** var ([siyahı](plugins/style-copy/skills/style-copy/THIRD_PARTY.md)). Məsələn, Remotion fərdi istifadəçilər və 3 nəfərə qədər şirkətlər üçün pulsuzdur, daha böyük şirkətlər üçün ödənişlidir; şəxsi kəsmə modeli (Robust Video Matting) GPL-3.0 lisenziyalıdır. İstifadədən əvvəl cari şərtləri yoxla.
