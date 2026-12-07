# Style Copy: necə quraşdırmalı və istifadə etməli?

Sosial mediada bəyəndiyin videonun linkini və öz videonu verirsən, **Style Copy** isə həmin videonun montaj stilini (effektlər, yazılar, animasiyalar) sənin videona tətbiq edir.

Texniki bilik lazım deyil. Heç bir kod yazmırsan, hər şeyi süni intellektdən adi sözlərlə xahiş edirsən. Python və digər köməkçi proqramları əvvəlcədən quraşdırmağa ehtiyac yoxdur: çatışmayanları Claude özü yükləyir.

## Sənə nə lazımdır?

- Kompüter: Apple Silicon çipli Mac (M1 və ya yeni) və ya Windows 10/11 64-bit
- Ən azı **8 GB RAM** (16 GB tövsiyə olunur)
- Ən azı **10 GB boş yer** (20 GB tövsiyə olunur)
- Windows-da **CUDA dəstəkli NVIDIA qrafik kartı** tövsiyə olunur (fondan kəsmə və transkripsiya xeyli sürətlənir); məcburi deyil
- **Claude** proqramı, içində **Claude Code** bölməsi ilə (ödənişli plan tələb olunur). Rəsmi saytdan yüklə: https://claude.com/download
- İnternet (ilk quraşdırmada təxminən 5 GB yükləmə)

Hər şey sənin kompüterində işləyir: kompüter nə qədər güclü olsa, video o qədər tez hazır olur. Ətraflı: [sistem tələbləri](README.md#-minimal-sistem-tələbləri).

## Quraşdırma (cəmi bir dəfə)

1. Claude proqramını aç və **Claude Code** bölməsinə keç.
2. Söhbət pəncərəsinə bunu yaz:

> Bu GitHub repodakı skili mənim üçün quraşdır: https://github.com/NasirMustafayev/style-copy — skil plugins/style-copy/skills/style-copy qovluğundadır, onu öz skillər qovluğuna köçür, SKILL.md faylını oxu və çatışmayan hər şeyi yüklə. Nəsə yükləməzdən əvvəl məndən icazə istə.

**Başqa yol:** [**style-copy.zip**](https://github.com/NasirMustafayev/style-copy/releases/latest/download/style-copy.zip) faylını yüklə, söhbətə sürüşdürüb at və yaz: *"Bu skili mənim üçün quraşdır. Çatışmayan hər şeyi özün yüklə."*

3. Claude nəyin yüklənəcəyini sənə qısaca deyəcək və icazə istəyəcək. **"Bəli"** yaz.
4. Gözlə. İnternetindən asılı olaraq bir az vaxt apara bilər.

Əgər ekranda icazə pəncərəsi çıxsa, təsdiqlə. Parolunu söhbətə **yazma**.

## İstifadə

1. Videonu Claude-a açdığın qovluğa qoy.
2. Yeni söhbət aç və bunu yaz:

> /style-copy (bəyəndiyin videonun linki) (öz videonun adı)

Və ya sadəcə adi sözlərlə:

> Bu linkdəki videonun stilini mənim videoma tətbiq et.

3. Bir az gözlə. Claude sənə hazır videonu verəcək.

Videonu adını yazmaq əvəzinə birbaşa söhbətə də ata bilərsən: faylı söhbət pəncərəsinə sürüşdür (və ya əlavə et düyməsi ilə seç).

## Bir neçə öz videon

Bir neçə video çəkmisənsə, hamısını söhbətə at və ya bir qovluğa qoyub qovluğun adını yaz. Claude onları göndərdiyin ardıcıllıqla birləşdirəcək (qovluqda: ilk çəkilən birinci). Başqa ardıcıllıq və ya videonun yalnız bir hissəsi lazımdırsa, sadəcə yaz:

> /style-copy (link) (video 1) (video 2) Əvvəl ikinci video olsun, birincidən yalnız ilk 5 saniyəni götür.

## Bir neçə nümunə video və öz istəkləri (istəyə görə)

Bir yox, bir neçə video linki verə bilərsən (4-ə qədər). Claude videolara baxıb səndən soruşacaq: hansı video əsas olsun (montajın quruluşu və tempi ondan götürülür) və digərlərindən nə götürülsün (yazılar, keçidlər, zoom, rənglər, fon, qrafika). Öz təklifini də göstərəcək, razısansa "bəli" yaz. İstəsən, bunu elə əvvəldən yaza bilərsən:

> /style-copy (link 1) (link 2) (öz videon) Əsas birinci video olsun, yazılar ikincidəki kimi olsun.

Öz fikirlərini də yaza bilərsən, məsələn: "rənglər isti olsun", "emoji istifadə etmə", "sonda Instagram adımı yaz", "nümunədən sakit olsun". Claude bunlara əməl edəcək. Videonu hazırlamazdan əvvəl də səndən başqa istəyin olub-olmadığını soruşacaq.

## Öz audio faylın

İstənilən videoya hazır audio faylını (m4a, mp3, wav və s.) əlavə edə bilərsən: faylı söhbətə at. Skill özü heç nə yazmır.

- **Üzsüz video:** danışıq olan audio faylını at, Claude yazıları deyilənlərə uyğun vaxtda göstərəcək.
- **Ayrı mikrofon faylın var:** "bu, videodakı eyni danışığın mikrofon faylıdır" yaz. Claude onu videoya uyğunlaşdıracaq, dodaqlar düz gələcək.
- **Videonun səsini dəyişmək:** "kameradakı səs əvəzinə bunu istifadə et" yaz. Dodaq hərəkətləri yeni səsə uyğun gəlməyəcək.
- **Mahnı** əlavə etmək üçün sadəcə onu musiqi kimi istədiyini yaz.
- **Səsi yaxşılaşdırmaq:** "səsi studiya kimi elə" yaz. Ton və səviyyə düzələcək, amma güclü əks-səda tam getməyəcək.
- **AI ilə studiya səsi (istəyə görə):** Claude əlavə yükləmə (təxminən 1,5 GB) üçün icazə istəyəcək. Səs kompüterində emal olunur, heç yerə göndərilmir. Nəticəni əvvəlki ilə müqayisə et, bəzən sözlər bir az dəyişə bilər.
- **Lazımsız yerləri kəsmək:** "pauzaları və iki dəfə dediyim yerləri kəs" yaz.

> /style-copy (link) (audio faylın) Bu audio ilə üzsüz video hazırla.

## Üfüqi, yoxsa şaquli?

Nümunə video üfüqidirsə, Claude soruşacaq: üfüqi qalsın, şaquli versiya olsun (Reels, TikTok, Shorts), yoxsa hər ikisi. Bunu əvvəldən də yaza bilərsən: "şaquli et".

## Məhsul şəkilləri

Videoda öz məhsulunu göstərmək istəyirsənsə, şəkilləri (məhsul fotosu, tətbiqin ekran görüntüləri, loqo) söhbətə at və ya qovluğun adını yaz. iPhone şəkilləri (HEIC) də olur. Sadə (ağ və ya bir rəngli) fonu olan məhsulun fonunu Claude silə bilər. Hansı şəklin nə vaxt görünəcəyini də yaza bilərsən.

> /style-copy (link) (məhsul şəkilləri) Bu məhsul üçün üzsüz reklam hazırla.

## İnsan olmayan videolar

Bəzi videolarda heç kim danışmır: yalnız yazılar, animasiyalar, ekran görüntüləri. Belə video göndərsən, öz videon lazım deyil. Claude səndən videonun nə haqqında olduğunu soruşacaq (məhsul, kimin üçün, əsas fikirlər, sonda nə etsinlər). Cavabına görə ekrandakı yazıları özü yazıb sənə göstərəcək. Təsdiq etdikdən sonra videonu hazırlayacaq.

## Musiqi

Claude səndən soruşacaq: öz musiqin varmı? Hüquqları sənə aid olan musiqi faylı varsa, göndər. Yoxdursa, Claude videoya uyğun yeni musiqi özü yaradacaq. Başqasının mahnısını istifadə etmə: Instagram videonu silə və ya səsini bağlaya bilər.

## 3D effektlər (istəyə görə)

Bəyəndiyin videoda 3D elementlər varsa, Claude sənə pulsuz **Blender** proqramını tövsiyə edəcək və soruşacaq. **"Bəli"** desən, onu quraşdırmağa kömək edəcək. **"Xeyr"** desən, videonu daha sadə effektlərlə hazırlayacaq.

## Nəticəni dəyişmək istəyirsən?

Sadəcə Claude-a yaz, məsələn:

- "Yazıları böyüt"
- "Musiqinin səsini azalt"
- "Rəngləri daha işıqlı et"
- "Yazılarda bu səhvi düzəlt"

## Daha yaxşı nəticə üçün

- Videonu **şaquli** çək.
- Başının üstündə və yanlarında **boş yer** saxla.
- **Sadə fon** və yaxşı işıq seç.
- Aydın danış.
- Paylaşmazdan əvvəl ekrandakı yazıları **yoxla**.
- Claude proqramında **ən güclü modeli** seç. Montajın keyfiyyəti modeldən çox asılıdır.
- Claude ekrana yazacağı sözləri sənə göstərəndə səhvləri düzəlt.
- Yaxşı montaj vaxt aparır: Claude videonu bir neçə dəfə yoxlayıb düzəldə bilər.

## Problem yaranarsa

Problemi Claude-a öz sözlərinlə yaz və ya ekranın şəklini göndər:

> Bu xəta çıxdı, düzəlt.

Instagram videosu yüklənməsə, videonu özün saxlayıb Claude-a ver.

## Bilməli olduqların

- Bəzi effektlər eynilə, bəziləri isə yaxın variantda alınır.
- Yalnız **stil** köçürülür. Başqasının videosunu, loqosunu və ya musiqisini öz videonda istifadə etmə.
- Skilin istifadə etdiyi bəzi alətlərin lisenziya şərtləri var. Böyük şirkət üçün istifadə edirsənsə, Claude-dan lisenziyaları yoxlamasını istə.
