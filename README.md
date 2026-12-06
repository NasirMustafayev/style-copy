# Style Copy 🎬

**Bəyəndiyin videonun montaj stilini öz videona köçür.**

Instagram, TikTok və ya YouTube videosunun linkini və öz videonu verirsən. Style Copy həmin videonun stilini (effektlər, yazılar, animasiyalar) təhlil edib sənin videona tətbiq etməyə çalışır. Montaj proqramı və kod bilmək lazım deyil.

## 🚀 Quraşdır — Claude Code (tövsiyə olunur)

Bu üsulla yenilikləri bir əmrlə alırsan, yenidən yükləmə lazım deyil:

```
/plugin marketplace add NasirMustafayev/style-copy
/plugin install style-copy@style-copy
```

Yeniləmək üçün: `/plugin update style-copy@style-copy`

## ⬇️ Əl ilə quraşdırma (Claude Code və ya başqa agent)

1. [**style-copy.skill**](style-copy.skill) faylına klik et.
2. **Download raw file** (yükləmə) düyməsini bas.
3. Faylı Claude Code söhbətinə sürüşdürüb at.
4. Yaz: *"Bu skili mənim üçün quraşdır. Çatışmayan hər şeyi özün yüklə."*
5. Claude icazə istəyəndə **"Bəli"** yaz.

Bu üsulda yeniləmə avtomatik deyil: yeni versiya çıxanda faylı təzədən yükləyib eyni addımları təkrar etməlisən.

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

**Quraşdırmaq üçün:** **style-copy.skill** faylını (bu, adi ZIP arxividir) agentinə ver və yaz:

> Bu skil faylını aç, öz skillər qovluğuna quraşdır, SKILL.md faylını oxu və çatışmayan hər şeyi yüklə. Nəsə yükləməzdən əvvəl məndən icazə istə.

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

Style Copy is a Claude Code skill that recreates the editing style of a reference social video on your own footage. **Claude Code users:** `/plugin marketplace add NasirMustafayev/style-copy` then `/plugin install style-copy@style-copy` — updates later with `/plugin update style-copy@style-copy`. **Any other agent:** download [style-copy.skill](style-copy.skill), drag it into the chat and ask it to install the skill. Setup downloads what it needs after asking you once. Tested on macOS only; Windows and Linux are untested.

The skill uses the open [Agent Skills](https://agentskills.io/) (`SKILL.md`) format. It has only been used with Claude Code. Other agents that can run programs on your computer, view images and write code may work, but this is **untested**: give your agent `style-copy.skill` (a ZIP archive), ask it to install it into its skills folder and read `SKILL.md`, and to ask you before downloading anything. Copy editing style only, never someone else's footage, music or branding.
