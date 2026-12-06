# Style Copy 🎬

**Bəyəndiyin videonun montaj stilini öz videona köçür.**

Instagram, TikTok və ya YouTube videosunun linkini və öz videonu verirsən. Style Copy həmin videonun stilini (effektlər, yazılar, animasiyalar) təhlil edib sənin videona tətbiq etməyə çalışır. Montaj proqramı və kod bilmək lazım deyil.

## 🚀 Quraşdır (3 üsul)

### 1️⃣ GitHub linkini AI-a ver (ən asan)

Heç nə yükləmədən, Claude Code-a (və ya başqa AI agentinə) sadəcə bunu yaz:

> Bu GitHub repodakı skili mənim üçün quraşdır: https://github.com/NasirMustafayev/style-copy — skil `plugins/style-copy/skills/style-copy` qovluğundadır, onu öz skillər qovluğuna köçür (Claude Code üçün `~/.claude/skills/style-copy`), SKILL.md faylını oxu və çatışmayan hər şeyi yüklə. Nəsə yükləməzdən əvvəl məndən icazə istə.

İcazə istəyəndə **"Bəli"** yaz.

### 2️⃣ ZIP faylını yüklə

1. Yüklə: [**style-copy.zip**](https://github.com/NasirMustafayev/style-copy/releases/latest/download/style-copy.zip) (həmişə ən son versiya, [Releases](https://github.com/NasirMustafayev/style-copy/releases/latest) səhifəsində də var).
2. Faylı Claude Code (və ya başqa AI agent) söhbətinə sürüşdürüb at.
3. Yaz: *"Bu skili mənim üçün quraşdır. Çatışmayan hər şeyi özün yüklə."*
4. İcazə istəyəndə **"Bəli"** yaz.

**Yeniləmək (1 və 2):** AI-a yaz: *"style-copy skilini GitHub-dakı son versiyaya yenilə."*

### 3️⃣ Claude Code plugin əmrləri

Bu repo özü Claude Code üçün plugin mənbəyidir (rəsmi Claude kataloqunda hələ yoxdur, amma bu əmrlər birbaşa GitHub-dan işləyir):

```
/plugin marketplace add NasirMustafayev/style-copy
/plugin install style-copy@style-copy
```

Yeniləmək üçün: `/plugin update style-copy@style-copy`

## ✨ İstifadə et

> /style-copy (bəyəndiyin videonun linki) (öz videonun adı)

Ətraflı izah: [**Quraşdırma təlimatı**](TELIMAT.md)

## 🧊 3D effektlər (istəyə görə)

Bəyəndiyin videoda 3D elementlər varsa, Style Copy daha yaxşı nəticə üçün pulsuz **Blender** proqramını tövsiyə edir. **Seçim sənindir:** razılaşsan, quraşdırmağa kömək edir; imtina etsən, daha sadə variantla davam edir. Blender böyük yükləmədir və 3D render daha çox vaxt aparır.

## 🤖 Başqa AI agentləri (yoxlanılmayıb)

Style Copy açıq [Agent Skills](https://agentskills.io/) (`SKILL.md`) formatındadır. Skil yalnız **Claude Code** ilə istifadə olunub. Codex, Cursor, Gemini CLI və ya GitHub Copilot kimi başqa agentlərdə də işləyə bilər, amma **bu hələ yoxlanılmayıb**.

Agent bunları bacarmalıdır:

- sənin kompüterində proqram işə salmaq
- şəkillərə baxmaq (videodan çıxarılan kadrlar)
- kod yazmaq və düzəltmək
- internetdən lazımi alətləri yükləmək

Adi veb və ya telefon söhbəti çox güman ki, kifayət etməyəcək.

**Quraşdırmaq üçün:** yuxarıdakı iki üsuldan birini istifadə et (ZIP faylı və ya GitHub linki).

`/style-copy` əmri işləməsə, adi sözlərlə yaz: *"style-copy skilindən istifadə edib bu linkdəki videonun stilini mənim videoma tətbiq et."*

Nəticənin keyfiyyəti istifadə etdiyin süni intellekt modelindən asılı olaraq fərqlənə bilər.

## Sənə lazımdır

- Mac və ya Windows kompüter
- Claude-un ödənişli planı (Claude Code ilə) və ya yuxarıdakı tələblərə cavab verən başqa agent
- İnternet və təxminən 5 GB boş yer

## Hazırkı vəziyyət

| Sistem | Vəziyyət |
|---|---|
| Mac | Alətlərin quraşdırılması və test videosu yoxlanılıb |
| Windows | **Hələ yoxlanılmayıb** |
| Linux | **Hələ yoxlanılmayıb** |

Bəzi effektlər eynilə, bəziləri isə yaxın variantda alınır. Problem görsən, [Issues](../../issues) bölməsində yaz.

## Qaydalar

- Yalnız **stili** köçür. Başqasının videosunu, loqosunu və ya musiqisini istifadə etmə.
- Video yükləyəndə həmin platformanın qaydalarına riayət et.
- Şəxsi video və məlumatlarını Issues bölməsinə yerləşdirmə.

## Lisenziya

Skilin öz kodu [MIT lisenziyası](LICENSE) ilə paylaşılır. Quraşdırma zamanı yüklənən alətlərin **öz lisenziyaları** var ([siyahı](plugins/style-copy/skills/style-copy/THIRD_PARTY.md)). Məsələn, Remotion fərdi istifadəçilər və 3 nəfərə qədər şirkətlər üçün pulsuzdur, daha böyük şirkətlər üçün ödənişlidir; şəxsi kəsmə modeli (Robust Video Matting) GPL-3.0 lisenziyalıdır. İstifadədən əvvəl cari şərtləri yoxla.

---

## English

If a reference video contains 3D elements, the skill recommends the free Blender app and lets you choose whether to use it.

Style Copy is an AI agent skill that recreates the editing style of a reference social video on your own footage. Setup downloads what it needs after asking you once. Tested on macOS with Claude Code; Windows and Linux are untested.

**Install, three ways:**

1. **Give your AI the repo link** (easiest): *"Install the skill from https://github.com/NasirMustafayev/style-copy — it is in `plugins/style-copy/skills/style-copy`; copy it into your skills folder (`~/.claude/skills/style-copy` for Claude Code), read SKILL.md and ask me before downloading anything."*
2. **Download the ZIP:** [style-copy.zip](https://github.com/NasirMustafayev/style-copy/releases/latest/download/style-copy.zip) (always the latest release). Drag it into your agent's chat and say: *"Install this skill for me and download anything missing."*
3. **Claude Code plugin commands:** this repo is its own plugin marketplace (not yet in the official Claude directory, but it installs straight from GitHub): `/plugin marketplace add NasirMustafayev/style-copy`, then `/plugin install style-copy@style-copy`; update with `/plugin update style-copy@style-copy`.

To update after 1 or 2, ask your AI to "update the style-copy skill to the latest version on GitHub".

The skill uses the open [Agent Skills](https://agentskills.io/) (`SKILL.md`) format. It has only been used with Claude Code. Other agents that can run programs on your computer, view images and write code may work, but this is **untested**: install it either way above. Copy editing style only, never someone else's footage, music or branding.
