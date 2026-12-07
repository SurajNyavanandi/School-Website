const CHAT_IMAGE_BASE = 'https://res.cloudinary.com/k71iz0v6/image/upload/v1796201029'
const SECURE_IMAGE_BASE = 'https://res.cloudinary.com/k71iz0v6/image/upload/v1796197537'
const SECURE_VIDEO_BASE = 'https://res.cloudinary.com/k71iz0v6/video/upload/v1796197531'
const RAMA_IMAGE_BASE = 'https://res.cloudinary.com/k71iz0v6/image/upload/v1796272456'
const RAMA_VIDEO_BASE = 'https://res.cloudinary.com/k71iz0v6/video/upload/v1796272565'

const MEDIA_PREFIX_CONFIG = {
  i: { type: 'image', ext: 'jpg', base: SECURE_IMAGE_BASE },
  r: { type: 'image', ext: 'png', base: CHAT_IMAGE_BASE },
  y: { type: 'image', ext: 'jpg', base: RAMA_IMAGE_BASE },
  v: { type: 'video', ext: 'mp4', base: SECURE_VIDEO_BASE },
  z: { type: 'video', ext: 'mp4', base: RAMA_VIDEO_BASE },
}

export function resolveMediaToken(spec) {
  const match = String(spec).trim().match(/^([iryvz])(\d+)(?:\s+(.+))?$/)
  if (!match) {
    throw new Error(`Invalid media token: ${spec}`)
  }
  const [, prefix, num] = match
  const cfg = MEDIA_PREFIX_CONFIG[prefix]
  const filename = `${prefix}${num}.${cfg.ext}`
  return {
    type: cfg.type,
    filename,
    url: `${cfg.base}/${filename}`,
    label: String(spec).trim(),
  }
}

export const COLLEGE_IMAGES_FOLDER_ITEMS = ['i50', 'i53', 'i58', 'i62', 'y27'].map(
  resolveMediaToken
)

export const SOME_IMPORTANT_FOLDER_ITEMS = ['y37', 'y38', 'y40', 'y41'].map(resolveMediaToken)

export const NOTES_FOLDER_ITEMS = ['y39'].map(resolveMediaToken)

export const PREVIOUS_EXTRA_FOLDER_ITEMS = [
  { type: 'image', filename: '10th.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431373/10th.jpg' },
  { type: 'image', filename: '2021Bathukkamma.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795434664/2021Bathukkamma.jpg' },
  { type: 'image', filename: '2021BathukammaStory.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795434661/2021BathukammaStory.jpg' },
  { type: 'image', filename: '2021JanCloseFriendStory.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795434663/2021JanCloseFriendStory.jpg' },
  { type: 'image', filename: '2021JanCloseFriendStory2.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795434665/2021JanCloseFriendStory2.jpg' },
  { type: 'image', filename: 'Green-0.1.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431379/Green-0.1.jpg' },
  { type: 'image', filename: 'GetTogether1.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431381/GetTogether1.jpg' },
  { type: 'image', filename: 'Water-Dp.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431394/Water-Dp.jpg' },
  { type: 'image', filename: '2023ActiveNowNotes2.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795434671/2023ActiveNowNotes2.jpg' },
  { type: 'image', filename: '2023OctDussehra.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795434674/2023OctDussehra.jpg' },
  { type: 'image', filename: 'WaterDp.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431373/WaterDp.jpg' },
  { type: 'image', filename: 'WaterDp1.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431374/WaterDp1.jpg' },
  { type: 'image', filename: 'T-shirtCollege.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431382/T-shirtCollege.jpg' },
  { type: 'image', filename: 'Screenshot_20260402_171236_Instagram.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431383/Screenshot_20260402_171236_Instagram.jpg' },
  { type: 'image', filename: '2025ShreeRamaNavami.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795434684/2025ShreeRamaNavami.jpg' },
  { type: 'image', filename: '2025ShreeRamaNavami2.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795434685/2025ShreeRamaNavami2.jpg' },
  { type: 'image', filename: '2025July25th.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795434674/2025July25th.jpg' },
  { type: 'image', filename: '2025JulyBdy.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795434682/2025JulyBdy.jpg' },
  { type: 'image', filename: 'Screenshot_20260629_192123_Instagram.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431376/Screenshot_20260629_192123_Instagram.jpg' },
  { type: 'image', filename: 'Green-1.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431382/Green-1.jpg' },
  { type: 'image', filename: '2025-ViratBdy.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795434659/2025-ViratBdy.jpg' },
  { type: 'image', filename: 'GetTogether2.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431381/GetTogether2.jpg' },
  { type: 'image', filename: 'Tatto1.png', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431378/Tatto1.png' },
  { type: 'image', filename: '2026JanStory.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795434661/2026JanStory.jpg' },
  { type: 'image', filename: 'Tatto.png', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431384/Tatto.png' },
  { type: 'image', filename: 'Screenshot_20260509_200632_Instagram.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431384/Screenshot_20260509_200632_Instagram.jpg' },
  { type: 'image', filename: 'Green-0.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431381/Green-0.jpg' },
  { type: 'image', filename: 'ViratStorySong.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431383/ViratStorySong.jpg' },
  { type: 'image', filename: 'VibeDp.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431379/VibeDp.jpg' },
  { type: 'image', filename: '2026ViratBdy.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795434662/2026ViratBdy.jpg' },
  { type: 'image', filename: 'Screenshot_20260623_172700_Instagram.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431385/Screenshot_20260623_172700_Instagram.jpg' },
  { type: 'image', filename: 'Child-College.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431394/Child-College.jpg' },
  { type: 'image', filename: 'DontDeserveStory.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795434661/DontDeserveStory.jpg' },
  { type: 'image', filename: 'Saree.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431373/Saree.jpg' },
  { type: 'image', filename: 'Green-3.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431374/Green-3.jpg' },
  { type: 'image', filename: 'Screenshot_20261025_200430_Instagram.jpg', url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431378/Screenshot_20261025_200430_Instagram.jpg' },
  {
    type: 'image',
    filename: 'IMG_0519.heic',
    url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1795431378/IMG_0519.heic',
    previewUrl: 'https://res.cloudinary.com/k71iz0v6/image/upload/f_auto,q_auto/v1795431378/IMG_0519.heic',
  },
  {
    type: 'video',
    filename: 'Miku_em_telusu_ammayilaki_boldu_untayi__._.__sonianaidu__selflove__trending__post__love__raviteja_MP4.mp4',
    url: 'https://res.cloudinary.com/k71iz0v6/video/upload/v1795431416/Miku_em_telusu_ammayilaki_boldu_untayi__._.__sonianaidu__selflove__trending__post__love__raviteja_MP4.mp4',
  },
]

export const EXTRA_FOLDER_ITEMS = [
  ...[
    'v5', 'v6',
    'r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r8', 'r9', 'r10', 'r11', 'r12', 'r13', 'r14',
    'y1', 'y30', 'y31', 'y32', 'y33', 'y36', 'y43',
    'i7', 'i49', 'i61',
    'y22', 'y49',
    'r16', 'r17', 'r18', 'r19', 'r20', 'r21', 'r23', 'r26', 'r33', 'r34',
  ].map(resolveMediaToken),
  ...PREVIOUS_EXTRA_FOLDER_ITEMS,
]

export const MEDIA_FOLDERS = [
  { id: 'college-images', name: 'College-Images', items: COLLEGE_IMAGES_FOLDER_ITEMS },
  { id: 'some-important', name: 'Some-Important', items: SOME_IMPORTANT_FOLDER_ITEMS },
  { id: 'notes', name: 'Notes', items: NOTES_FOLDER_ITEMS },
  { id: 'extra', name: 'extra', items: EXTRA_FOLDER_ITEMS },
]
