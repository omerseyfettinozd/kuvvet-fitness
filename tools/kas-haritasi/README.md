# Kas haritası render hattı

Kaynak model: Z-Anatomy (Gauthier Kervyn, BodyParts3D tabanlı), CC BY-SA 4.0.
`MuscularSystem100.fbx` ve `SkeletalSystem100.fbx` dosyaları github.com/LluisV/Z-Anatomy-Sample deposunun
`Assets/Models/1.0 Models/` klasöründen indirilir (repoya eklenmez, ~80 MB).

1. `blender -b --factory-startup --python render_za.py -- <fbx klasörü> <çıktı>`
   Ön ve arka için gri, kırmızı ve kas kimliği render'ları + `kaslar.json` (Cycles, GPU).
2. `blender -b --factory-startup --python render_za.py -- <fbx klasörü> <çıktı> kimlik2`
   Oblik kasları gizleyen ek kimlik geçişi (rectus abdominis'i kılıfının altından ayırmak için).
3. `python3 build_assets.py <çıktı> ../../assets/images`
   `kas-{on,arka}-{gri,kirmizi}.webp`, `kas-{on,arka}-kimlik.png` (R + G*256 = kas numarası) ve `kaslar.json`.

Kas → site grubu eşlemesi `render_za.py` içindeki `GROUPS` listesinde. Render'lar da CC BY-SA 4.0'dır.
