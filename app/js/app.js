/* Pure ES5 Tizen2.4 Media Player (Hybrid filesystem + content API for >2GB MKV, Photos, Audio) */
(function () {
    'use strict';

    var APP_VERSION = '1.0';

    var KEY = {
        LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40, ENTER: 13,
        BACK: 10009,
        PLAY: 415, PAUSE: 19, STOP: 413, REWIND: 412, FF: 417, PLAYPAUSE: 10252,
        INFO: 457, TOOLS: 10135, RED: 403, GREEN: 404, YELLOW: 405, BLUE: 406
    };

    var REGISTER_KEYS = [
        'MediaPlay', 'MediaPause', 'MediaStop',
        'MediaRewind', 'MediaFastForward', 'MediaPlayPause',
        'Info', 'Tools', 'ColorF0Red', 'ColorF1Green', 'ColorF2Yellow', 'ColorF3Blue'
    ];

    var VIDEO_EXTS = {
        mkv: 1, mp4: 1, avi: 1, mov: 1, ts: 1, m2ts: 1, mts: 1,
        webm: 1, wmv: 1, flv: 1, m4v: 1, mpg: 1, mpeg: 1, vob: 1,
        asf: 1, '3gp': 1, tp: 1, trp: 1, divx: 1, ogm: 1, ogv: 1
    };

    var IMAGE_EXTS = {
        jpg: 1, jpeg: 1, png: 1, gif: 1, bmp: 1, webp: 1
    };

    var AUDIO_EXTS = {
        mp3: 1, flac: 1, wav: 1, aac: 1, ogg: 1, m4a: 1, wma: 1, opus: 1
    };

    var STATIC_ROOTS = [
        'removable_sda1', 'removable_sdb1',
        'removable1', 'removable2', 'removable3', 'removable4'
    ];

    var HIDDEN_DIRS = {
        'System Volume Information': 1,
        '$RECYCLE.BIN': 1,
        'RECYCLER': 1,
        'lost+found': 1
    };

    var SEG_COUNT = 5;
    var LANGUAGES = [
        { id: 'en', label: 'English' },
        { id: 'ru', label: 'Русский' }
    ];
    var MEDIA_FILTERS = [
        { id: 'all',   ru: 'Все',    en: 'All' },
        { id: 'video', ru: 'Видео',  en: 'Videos' },
        { id: 'image', ru: 'Фото',   en: 'Photos' },
        { id: 'audio', ru: 'Музыка', en: 'Audio' }
    ];
    var VIEW_MODES = [
        { id: 'list-lg', ru: 'Список (крупно)', en: 'List (large)' },
        { id: 'list-sm', ru: 'Список (мелко)',  en: 'List (small)' },
        { id: 'grid-lg', ru: 'Плитки (крупно)', en: 'Grid (large)' },
        { id: 'grid-sm', ru: 'Плитки (мелко)',  en: 'Grid (small)' }
    ];
    var PREVIEW_MODES = [
        { id: 'frame', ru: 'Кадр',              en: 'Frame' },
        { id: 'live',  ru: 'Живое (без звука)', en: 'Live (muted)' },
        { id: 'off',   ru: 'Выкл',              en: 'Off' }
    ];
    var SORT_MODES = [
        { id: 'name-asc',  ru: 'Имя А → Я',    en: 'Name A → Z' },
        { id: 'name-desc', ru: 'Имя Я → А',    en: 'Name Z → A' },
        { id: 'date-desc', ru: 'Новые сверху', en: 'Newest first' },
        { id: 'size-desc', ru: 'По размеру',   en: 'Largest first' }
    ];
    var OSD_SIZES = [
        { id: 'compact', ru: 'Компактный', en: 'Compact' },
        { id: 'mini',    ru: 'Мини',       en: 'Mini' },
        { id: 'normal',  ru: 'Обычный',    en: 'Normal' }
    ];
    var LINE_STEPS = [
        { ru: '10 сек', en: '10 sec', ms: 10000 },
        { ru: '30 сек', en: '30 sec', ms: 30000 },
        { ru: '1 мин',  en: '1 min',  ms: 60000 }
    ];
    var SEEK_STEPS = [
        { ru: '30 сек', en: '30 sec', ms: 30000 },
        { ru: '1 мин',  en: '1 min',  ms: 60000 },
        { ru: '5 мин',  en: '5 min',  ms: 300000 }
    ];
    var REPEAT_MODES = [
        { id: 'off', ru: 'Выкл',      en: 'Off' },
        { id: 'all', ru: 'Вся папка', en: 'All folder' },
        { id: 'one', ru: 'Один файл', en: 'Single file' }
    ];

    var I18N = {
        ru: {
            ready: 'Готово',
            bsTitle: 'Настройки Tizen2.4 Media Player',
            about: 'О приложении / Поддержать',
            aboutHint: 'Отсканируйте QR-код, чтобы открыть проект или поддержать разработку.',
            aboutNetwork: 'Сеть TON (The Open Network)',
            aboutClose: 'OK или BACK — вернуться в настройки',
            bsFooter: 'Вверх/Вниз: выбор  |  OK / Влево / Вправо: изменить  |  BACK: закрыть',
            loading: 'Загрузка...',
            photoHint: '◄ / ►: фото  |  OK: слайд-шоу  |  ▲ / ▼: поворот  |  INFO: инфо  |  BACK: выход',
            settings: 'Настройки',
            now: 'сейчас',
            secUnit: 'с',
            minUnit: 'м',
            gt2gb: '>2 ГБ',
            gbUnit: 'ГБ',
            mbUnit: 'МБ',
            kbUnit: 'КБ',
            folder: 'Папка',
            folderOpenMeta: 'Нажмите OK чтобы открыть папку',
            folderHint: 'Вверх в начале списка → Фильтр / Вид / Настройки',
            upTitle: 'На уровень выше',
            upMeta: 'Возврат в предыдущую папку',
            upItem: '.. (назад)',
            backShort: 'Назад',
            usbDrive: 'USB-накопитель',
            format: 'Формат',
            size: 'Размер',
            date: 'Дата',
            loadingPhoto: 'Загрузка фото...',
            resolution: 'Разрешение',
            photoOpenHint: 'OK: открыть фото на весь экран',
            audioFile: 'Аудиофайл',
            duration: 'Длительность',
            audioOpenHint: 'OK: воспроизвести музыку',
            previewIn1s: 'Превью через 1 с...',
            audioTracksLabel: 'Аудиодорожек',
            subtitles: 'Субтитры',
            stoppedAt: 'Остановлено на ',
            videoOpenHint: 'OK: смотреть на весь экран',
            photoBadge: 'ФОТО',
            photoOpenErr: 'Не удалось открыть фото',
            loadingPreview: 'Загрузка превью...',
            previewLiveBadge: 'ПРЕВЬЮ 2×',
            previewFrameBadge: 'КАДР',
            previewUnavailable: 'Превью недоступно',
            statFolders: 'папок',
            statVideos: 'видео',
            statPhotos: 'фото',
            statAudios: 'аудио',
            statHint: '► с края / INFO / ЗЕЛЁНАЯ: Настройки',
            searchingUsb: 'Поиск USB-диска...',
            fsUnavailable: 'Ошибка: tizen.filesystem недоступен',
            usbDrives: 'USB-накопители',
            readingDir: 'Чтение: ',
            dirReadErr: 'Не удалось прочитать папку',
            dirPartialLog: 'Список может быть неполным: ',
            dirPartialToast: 'Не все данные папки удалось прочитать',
            noUsbDrives: 'USB-накопители не найдены. Подключите флешку и нажмите КРАСНУЮ кнопку.',
            noFilesFilter: 'Нет файлов по выбранному фильтру',
            fromPrefix: 'с ',
            video: 'Видео',
            photo: 'Фото',
            music: 'Музыка',
            bsLang: 'Язык интерфейса',
            bsFilter: 'Показывать файлы',
            bsView: 'Вид папок и файлов',
            bsPreview: 'Превью видео и фото',
            bsSort: 'Сортировка',
            bsOsdSize: 'Размер панели плеера',
            bsLineStep: 'Шаг стрелок на линии',
            bsSeekStep: 'Шаг кнопок ◄◄ / ►►',
            bsRepeat: 'Повтор по умолчанию',
            bsAspect: 'Экран по умолчанию',
            bsDiagLog: 'Логирование ошибок',
            bsViewLog: 'Лог ошибок',
            bsViewLogVal: 'Открыть',
            bsClearRes: 'Очистить позиции просмотра',
            onLabel: 'Вкл',
            offLabel: 'Выкл',
            diagLogOnToast: 'Логирование: ВКЛ (localStorage OK)',
            diagLogOffToast: 'Логирование: выкл',
            diagLogWriteErr: 'Ошибка записи лога в localStorage',
            diagPrefsErr: 'Не удалось сохранить настройку логирования',
            lvClearErr: 'Не удалось очистить лог ошибок',
            lvReadErr: 'Не удалось прочитать лог ошибок',
            lvTitle: 'Лог ошибок',
            lvFooter: 'Вверх/Вниз: прокрутка  |  Влево/Вправо: начало/конец  |  КРАСНАЯ: очистить  |  BACK: закрыть',
            lvEmpty: 'Лог пуст. Включите «Логирование ошибок» в настройках.',
            lvCleared: 'Лог ошибок очищен',
            lvEntries: 'записей',
            lvStorageOk: 'localStorage OK',
            lvStorageErr: 'ошибка localStorage',
            stretch: 'Растянуть',
            auto: 'Авто',
            resumeCleared: 'История позиций очищена',
            resumeClearErr: 'Не удалось очистить историю позиций',
            slideshowOn: 'Слайд-шоу: ВКЛ',
            photoLoadErr: 'Не удалось загрузить фото',
            slideshowOff: 'Слайд-шоу: выкл',
            slideshowEvery5s: 'Слайд-шоу: каждые 5 сек',
            avplayUnavailable: 'webapis.avplay недоступен',
            avplayOpenErr: 'Не удалось открыть файл через AVPlay',
            playStartErr: 'Ошибка запуска: ',
            resumingFrom: 'Продолжение с ',
            playbackEnded: 'Воспроизведение завершено',
            playbackErr: 'Ошибка воспроизведения: ',
            restartToast: 'В начало (00:00)',
            restartFileToast: 'В начало файла',
            lastFileToast: 'Это последний файл в папке',
            repeatPrefix: 'Повтор: ',
            audioTracksCount: 'Аудиодорожек: ',
            audioPrefix: 'Аудио: ',
            audioErr: 'Ошибка аудио: ',
            noSubtitles: 'Встроенных субтитров нет',
            subsOff: 'Субтитры: выкл',
            subsPrefix: 'Субтитры: ',
            subsErr: 'Ошибка субтитров: ',
            aspectStretch: 'Экран: растянуть',
            aspectAuto: 'Экран: авто',
            btnRestart: 'В начало (00:00)',
            btnPrevAudio: 'Предыдущий трек',
            btnPrevVideo: 'Предыдущее видео',
            btnRew: 'Назад ',
            btnPlay: 'Воспроизвести',
            btnPause: 'Пауза',
            btnFf: 'Вперёд ',
            btnNextAudio: 'Следующий трек',
            btnNextVideo: 'Следующее видео',
            none: 'нет',
            offLower: 'выкл',
            psAudio: 'Аудиодорожка',
            psSubs: 'Субтитры',
            psAspect: 'Экран',
            psOsdSize: 'Размер панели',
            psLineStep: 'Шаг на линии (◄/►)',
            psSeekStep: 'Шаг ◄◄ / ►►',
            psLang: 'Язык',
            psDiagLog: 'Логирование',
            psExit: 'Список файлов',
            openingFile: 'Открытие файла...',
            buffering: 'Буферизация...',
            rescanningUsb: 'Обновление USB-дисков...',
            viewPrefix: 'Вид: ',
            filterPrefix: 'Фильтр: '
        },
        en: {
            ready: 'Ready',
            bsTitle: 'Tizen2.4 Media Player Settings',
            about: 'About / Donate',
            aboutHint: 'Scan a QR code to visit the project or support development.',
            aboutNetwork: 'TON network (The Open Network)',
            aboutClose: 'OK or BACK to return to settings',
            bsFooter: 'Up/Down: select  |  OK / Left / Right: change  |  BACK: close',
            loading: 'Loading...',
            photoHint: '◄ / ►: photo  |  OK: slideshow  |  ▲ / ▼: rotate  |  INFO: info  |  BACK: exit',
            settings: 'Settings',
            now: 'now',
            secUnit: 's',
            minUnit: 'm',
            gt2gb: '>2 GB',
            gbUnit: 'GB',
            mbUnit: 'MB',
            kbUnit: 'KB',
            folder: 'Folder',
            folderOpenMeta: 'Press OK to open folder',
            folderHint: 'Up at top of list → Filter / View / Settings',
            upTitle: 'Parent folder',
            upMeta: 'Return to previous folder',
            upItem: '.. (up)',
            backShort: 'Up',
            usbDrive: 'USB drive',
            format: 'Format',
            size: 'Size',
            date: 'Date',
            loadingPhoto: 'Loading photo...',
            resolution: 'Resolution',
            photoOpenHint: 'OK: view photo fullscreen',
            audioFile: 'Audio file',
            duration: 'Duration',
            audioOpenHint: 'OK: play audio',
            previewIn1s: 'Preview in 1 s...',
            audioTracksLabel: 'Audio tracks',
            subtitles: 'Subtitles',
            stoppedAt: 'Stopped at ',
            videoOpenHint: 'OK: watch fullscreen',
            photoBadge: 'PHOTO',
            photoOpenErr: 'Failed to open photo',
            loadingPreview: 'Loading preview...',
            previewLiveBadge: 'LIVE 2×',
            previewFrameBadge: 'FRAME',
            previewUnavailable: 'Preview unavailable',
            statFolders: 'folders',
            statVideos: 'videos',
            statPhotos: 'photos',
            statAudios: 'audio',
            statHint: '► from edge / INFO / GREEN: Settings',
            searchingUsb: 'Searching for USB drive...',
            fsUnavailable: 'Error: tizen.filesystem unavailable',
            usbDrives: 'USB drives',
            readingDir: 'Reading: ',
            dirReadErr: 'Failed to read folder',
            dirPartialLog: 'Listing may be incomplete: ',
            dirPartialToast: 'Some folder entries could not be read',
            noUsbDrives: 'No USB drives found. Connect a USB drive and press RED to rescan.',
            noFilesFilter: 'No files for selected filter',
            fromPrefix: 'at ',
            video: 'Video',
            photo: 'Photo',
            music: 'Audio',
            bsLang: 'Interface language',
            bsFilter: 'Show files',
            bsView: 'Browser view',
            bsPreview: 'Video & photo preview',
            bsSort: 'Sort order',
            bsOsdSize: 'Player OSD size',
            bsLineStep: 'Timeline arrow step',
            bsSeekStep: '◄◄ / ►► button step',
            bsRepeat: 'Default repeat',
            bsAspect: 'Default aspect ratio',
            bsDiagLog: 'Error logging',
            bsViewLog: 'Error log',
            bsViewLogVal: 'Open',
            bsClearRes: 'Clear resume history',
            onLabel: 'On',
            offLabel: 'Off',
            diagLogOnToast: 'Error logging: ON (localStorage OK)',
            diagLogOffToast: 'Error logging: off',
            diagLogWriteErr: 'Failed to write log to localStorage',
            diagPrefsErr: 'Could not save the logging setting',
            lvClearErr: 'Could not clear the error log',
            lvReadErr: 'Could not read the error log',
            lvTitle: 'Error log',
            lvFooter: 'Up/Down: scroll  |  Left/Right: top/bottom  |  RED: clear  |  BACK: close',
            lvEmpty: 'Log is empty. Enable "Error logging" in Settings.',
            lvCleared: 'Error log cleared',
            lvEntries: 'entries',
            lvStorageOk: 'localStorage OK',
            lvStorageErr: 'localStorage error',
            stretch: 'Stretch',
            auto: 'Auto',
            resumeCleared: 'Resume history cleared',
            resumeClearErr: 'Could not clear resume history',
            slideshowOn: 'Slideshow: ON',
            photoLoadErr: 'Failed to load photo',
            slideshowOff: 'Slideshow: off',
            slideshowEvery5s: 'Slideshow: every 5 sec',
            avplayUnavailable: 'webapis.avplay unavailable',
            avplayOpenErr: 'Failed to open file via AVPlay',
            playStartErr: 'Playback start error: ',
            resumingFrom: 'Resuming from ',
            playbackEnded: 'Playback completed',
            playbackErr: 'Playback error: ',
            restartToast: 'Restart (00:00)',
            restartFileToast: 'Restarted from beginning',
            lastFileToast: 'Last file in folder',
            repeatPrefix: 'Repeat: ',
            audioTracksCount: 'Audio tracks: ',
            audioPrefix: 'Audio: ',
            audioErr: 'Audio error: ',
            noSubtitles: 'No embedded subtitles',
            subsOff: 'Subtitles: off',
            subsPrefix: 'Subtitles: ',
            subsErr: 'Subtitle error: ',
            aspectStretch: 'Aspect: stretch',
            aspectAuto: 'Aspect: auto',
            btnRestart: 'Restart (00:00)',
            btnPrevAudio: 'Previous track',
            btnPrevVideo: 'Previous video',
            btnRew: 'Back ',
            btnPlay: 'Play',
            btnPause: 'Pause',
            btnFf: 'Forward ',
            btnNextAudio: 'Next track',
            btnNextVideo: 'Next video',
            none: 'none',
            offLower: 'off',
            psAudio: 'Audio track',
            psSubs: 'Subtitles',
            psAspect: 'Aspect ratio',
            psOsdSize: 'OSD size',
            psLineStep: 'Timeline step (◄/►)',
            psSeekStep: '◄◄ / ►► step',
            psLang: 'Language',
            psDiagLog: 'Error logging',
            psExit: 'File list',
            openingFile: 'Opening file...',
            buffering: 'Buffering...',
            rescanningUsb: 'Rescanning USB drives...',
            viewPrefix: 'View: ',
            filterPrefix: 'Filter: '
        }
    };

    var OSD_HIDE_MS = 5000;
    var OSD_BACK_GRACE_MS = 1200;
    var PHOTO_OSD_MS = 4000;
    var SLIDESHOW_MS = 5000;
    var PREVIEW_DELAY_MS = 1000;
    var PHOTO_PREVIEW_DELAY_MS = 220;
    var PREVIEW_CLOSE_DELAY_MS = 260;
    var SCRUB_COMMIT_MS = 380;
    var CONTENT_FIND_TIMEOUT_MS = 2000;
    var CONTENT_FIND_LARGE_TIMEOUT_MS = 4500;
    var FS_LIST_TIMEOUT_MS = 6000;
    var CONTENT_DIRS_TIMEOUT_MS = 4000;
    var SCAN_TIMEOUT_MS = 6000;
    var SEEK_TIMEOUT_MS = 5000;
    var RESUME_SAVE_INTERVAL_MS = 10000;
    var RESUME_KEY = 'tzn24mp_resume_v1';
    var PREFS_KEY = 'tzn24mp_prefs_v1';
    var DIAG_LOG_KEY = 'tzn24mp_diag_log_v1';
    var MAX_RESUME_ENTRIES = 200;
    var DIAG_FLUSH_DELAY_MS = 4000;
    var DIAG_HEARTBEAT_MS = 300000;
    var MAX_DIAG_ENTRIES = 300;
    var MAX_DIAG_CHARS = 65536;

    var SVG = {
        folderSm: '<svg width="30" height="26" viewBox="0 0 30 26"><path d="M2 5c0-1.6 1.3-3 3-3h7l3 3h10c1.7 0 3 1.3 3 3v13c0 1.7-1.3 3-3 3H5c-1.7 0-3-1.3-3-3V5z" fill="#f0ba4d"/><path d="M2 9h26v12c0 1.7-1.3 3-3 3H5c-1.7 0-3-1.3-3-3V9z" fill="#ffd26e"/></svg>',
        folderLg: '<svg width="70" height="58" viewBox="0 0 30 26"><path d="M2 5c0-1.6 1.3-3 3-3h7l3 3h10c1.7 0 3 1.3 3 3v13c0 1.7-1.3 3-3 3H5c-1.7 0-3-1.3-3-3V5z" fill="#e5ac3f"/><path d="M2 9h26v12c0 1.7-1.3 3-3 3H5c-1.7 0-3-1.3-3-3V9z" fill="#ffd26e"/></svg>',
        videoSm:  '<svg width="30" height="24" viewBox="0 0 30 24"><rect x="2" y="2" width="26" height="20" rx="3" fill="#234843" stroke="#58d69a" stroke-width="2"/><polygon points="12,7 21,12 12,17" fill="#6ee7b7"/></svg>',
        videoLg:  '<svg width="66" height="52" viewBox="0 0 30 24"><rect x="2" y="2" width="26" height="20" rx="3" fill="#1e3b38" stroke="#58d69a" stroke-width="1.8"/><polygon points="12,7 21,12 12,17" fill="#6ee7b7"/></svg>',
        imageSm:  '<svg width="30" height="24" viewBox="0 0 30 24"><rect x="2" y="2" width="26" height="20" rx="3" fill="#2a2448" stroke="#a694ff" stroke-width="2"/><circle cx="10" cy="9" r="2.5" fill="#d8ceff"/><polygon points="5,19 13,11 18,16 21,13 26,19" fill="#9c89ff"/></svg>',
        imageLg:  '<svg width="66" height="52" viewBox="0 0 30 24"><rect x="2" y="2" width="26" height="20" rx="3" fill="#262040" stroke="#a694ff" stroke-width="1.8"/><circle cx="10" cy="9" r="2.5" fill="#d8ceff"/><polygon points="5,19 13,11 18,16 21,13 26,19" fill="#9c89ff"/></svg>',
        audioSm:  '<svg width="30" height="24" viewBox="0 0 30 24"><rect x="2" y="2" width="26" height="20" rx="3" fill="#3f212b" stroke="#ff8fa3" stroke-width="2"/><path d="M13 16V7l8-2v9" fill="none" stroke="#ffb3c1" stroke-width="2"/><circle cx="11" cy="16" r="2.4" fill="#ffb3c1"/><circle cx="19" cy="14" r="2.4" fill="#ffb3c1"/></svg>',
        audioLg:  '<svg width="66" height="52" viewBox="0 0 30 24"><rect x="2" y="2" width="26" height="20" rx="3" fill="#3a1e28" stroke="#ff8fa3" stroke-width="1.8"/><path d="M13 16V7l8-2v9" fill="none" stroke="#ffb3c1" stroke-width="2"/><circle cx="11" cy="16" r="2.4" fill="#ffb3c1"/><circle cx="19" cy="14" r="2.4" fill="#ffb3c1"/></svg>',
        audioXL:  '<svg width="110" height="110" viewBox="0 0 30 24"><path d="M12 17V5l11-2v12" fill="none" stroke="#70c8ff" stroke-width="2.2"/><circle cx="9.5" cy="17" r="3" fill="#70c8ff"/><circle cx="20.5" cy="15" r="3" fill="#70c8ff"/></svg>',
        upSm:     '<svg width="28" height="24" viewBox="0 0 28 24"><path d="M12 4L3 12l9 8v-5h11v-6H12V4z" fill="#89b4db"/></svg>',
        upLg:     '<svg width="58" height="48" viewBox="0 0 28 24"><path d="M12 4L3 12l9 8v-5h11v-6H12V4z" fill="#89b4db"/></svg>',
        usbSm:    '<svg width="28" height="24" viewBox="0 0 28 24"><rect x="3" y="6" width="16" height="12" rx="2" fill="#58c4f6"/><rect x="19" y="8" width="6" height="8" fill="#a8dff8"/></svg>',
        usbLg:    '<svg width="62" height="50" viewBox="0 0 28 24"><rect x="3" y="6" width="16" height="12" rx="2" fill="#58c4f6"/><rect x="19" y="8" width="6" height="8" fill="#a8dff8"/></svg>',
        filterIco:'<svg width="19" height="19" viewBox="0 0 20 20"><polygon points="2,3 18,3 12,10 12,17 8,15 8,10" fill="#fff"/></svg>',
        viewIco:  '<svg width="19" height="19" viewBox="0 0 20 20"><rect x="2" y="2" width="6" height="6" fill="#fff"/><rect x="12" y="2" width="6" height="6" fill="#fff"/><rect x="2" y="12" width="6" height="6" fill="#fff"/><rect x="12" y="12" width="6" height="6" fill="#fff"/></svg>',
        refresh:  '<svg width="19" height="19" viewBox="0 0 20 20"><path d="M16 10a6 6 0 1 1-1.8-4.3L12 8h6V2l-2.3 2.3A8 8 0 1 0 18 10h-2z" fill="#fff"/></svg>',
        prev:     '<svg width="24" height="20" viewBox="0 0 26 22"><rect x="2" y="3" width="3" height="16" fill="#fff"/><polygon points="14,3 5,11 14,19" fill="#fff"/><polygon points="24,3 15,11 24,19" fill="#fff"/></svg>',
        rew:      '<svg width="24" height="20" viewBox="0 0 26 22"><polygon points="13,3 3,11 13,19" fill="#fff"/><polygon points="23,3 13,11 23,19" fill="#fff"/></svg>',
        play:     '<svg width="20" height="22" viewBox="0 0 22 24"><polygon points="4,2 20,12 4,22" fill="#fff"/></svg>',
        pause:    '<svg width="20" height="22" viewBox="0 0 22 24"><rect x="3" y="3" width="5" height="18" fill="#fff"/><rect x="14" y="3" width="5" height="18" fill="#fff"/></svg>',
        ff:       '<svg width="24" height="20" viewBox="0 0 26 22"><polygon points="3,3 13,11 3,19" fill="#fff"/><polygon points="13,3 23,11 13,19" fill="#fff"/></svg>',
        next:     '<svg width="24" height="20" viewBox="0 0 26 22"><polygon points="2,3 11,11 2,19" fill="#fff"/><polygon points="12,3 21,11 12,19" fill="#fff"/><rect x="21" y="3" width="3" height="16" fill="#fff"/></svg>',
        restart:  '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 5a7 7 0 1 1-6.5 9.6l2-.8A4.9 4.9 0 1 0 12 7.1V10.5L6.5 6.1 12 1.8V5z" fill="#fff"/></svg>',
        repeat:   '<svg width="24" height="20" viewBox="0 0 26 22"><path d="M5 7h13v3l5-4.5L18 1v3H3v6h2V7zm16 8H8v-3l-5 4.5L8 21v-3h15v-6h-2v3z" fill="#fff"/></svg>',
        gear:     '<svg width="20" height="20" viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.2 7.2 0 0 0-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.56-1.62.94l-2.39-.96a.5.5 0 0 0-.6.22L2.7 8.84a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94L2.82 14.52a.5.5 0 0 0-.12.64l1.92 3.32a.5.5 0 0 0 .6.22l2.39-.96c.49.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96a.5.5 0 0 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z" fill="#fff"/></svg>',
        miniPlay: '<svg width="16" height="18" viewBox="0 0 16 18"><polygon points="2,1 15,9 2,17" fill="none" stroke="#fff" stroke-width="2"/></svg>',
        miniPause:'<svg width="16" height="18" viewBox="0 0 16 18"><rect x="2" y="2" width="4" height="14" fill="#fff"/><rect x="10" y="2" width="4" height="14" fill="#fff"/></svg>'
    };

    var PLAY_BTN_IDX = 2;
    var BAR_BUTTONS = [
        { id: 'prev',    group: 'center' },
        { id: 'rew',     group: 'center' },
        { id: 'play',    group: 'center' },
        { id: 'ff',      group: 'center' },
        { id: 'next',    group: 'center' },
        { id: 'restart', group: 'aux'    },
        { id: 'repeat',  group: 'right'  },
        { id: 'gear',    group: 'right'  }
    ];

    var HEADER_BUTTONS = [
        { id: 'filter',   ru: 'Фильтр',    en: 'Filter',   icon: SVG.filterIco },
        { id: 'view',     ru: 'Вид',       en: 'View',     icon: SVG.viewIco },
        { id: 'settings', ru: 'Настройки', en: 'Settings', icon: SVG.gear },
        { id: 'refresh',  ru: 'Диски',     en: 'Drives',   icon: SVG.refresh }
    ];

    var probe = {
        appName: 'Tizen2.4 Media Player',
        version: APP_VERSION,
        hasFilesystem: typeof tizen !== 'undefined' && !!tizen.filesystem,
        hasContent: typeof tizen !== 'undefined' && !!tizen.content,
        hasAvplay: typeof webapis !== 'undefined' && !!webapis.avplay,
        contentDirCount: 0,
        lastDirStats: null,
        previewStatus: 'idle',
        logs: [],
        diagLogEnabled: false,
        diagLogStorageOk: null,
        diagLogCount: 0,
        diagLogLastError: ''
    };
    window.__usbProbe = probe;

    var el = {};
    var toastTimer = null;
    var osdTimer = null;
    var subtitleTimer = null;
    var lastOsdAutoHideTime = 0;
    var suppressBufferingOsdUntil = 0;
    var lastResumeSaveAt = 0;
    var resumeMapCache = null;

    function validId(arr, val, fallback) {
        for (var i = 0; i < arr.length; i++) if (arr[i].id === val) return val;
        return fallback;
    }

    function clampIdx(arr, val, fallback) {
        if (typeof val !== 'number' || isNaN(val)) return fallback;
        var n = Math.floor(val);
        return (n >= 0 && n < arr.length) ? n : fallback;
    }

    function detectDefaultLang() {
        var nav = (typeof navigator !== 'undefined' && (navigator.language || navigator.userLanguage)) || '';
        return String(nav).toLowerCase().indexOf('ru') === 0 ? 'ru' : 'en';
    }

    // Preferences
    var prefs = loadPrefs();
    var lang        = validId(LANGUAGES, prefs.lang, detectDefaultLang());
    var mediaFilter = validId(MEDIA_FILTERS, prefs.mediaFilter, 'all');
    var viewMode    = validId(VIEW_MODES, prefs.viewMode, 'list-lg');
    var previewMode = validId(PREVIEW_MODES, prefs.previewMode, 'frame');
    var sortMode    = validId(SORT_MODES, prefs.sortMode, 'name-asc');
    var osdSize     = validId(OSD_SIZES, prefs.osdSize, 'compact');
    var lineStepIdx = clampIdx(LINE_STEPS, prefs.lineStepIdx, 0);
    var seekStepIdx = clampIdx(SEEK_STEPS, prefs.seekStepIdx, 1);
    var repeatMode  = validId(REPEAT_MODES, prefs.repeatMode, 'off');
    var fullScreen  = !!prefs.fullScreen;
    var diagLogEnabled = !!prefs.diagLog;
    probe.diagLogEnabled = diagLogEnabled;

    var diagLogEntries = [];
    var diagLogLoaded = false;
    var diagLogDirty = false;
    var diagLogFlushTimer = null;
    var lastDiagHeartbeatAt = 0;

    function tr(key) {
        var dict = I18N[lang] || I18N.en;
        if (dict[key] !== undefined) return dict[key];
        return I18N.en[key] !== undefined ? I18N.en[key] : key;
    }

    function pickLabel(entry) {
        if (!entry) return '';
        return entry[lang] || entry.en || entry.ru || entry.label || '';
    }

    // Content API directory index: normalized dirURI -> content directory id
    var contentDirMap = {};
    var contentDirsReady = false;
    var brokenContentDirs = {};

    // Browser state
    var mode = 'browser';         // 'browser' | 'player' | 'photo'
    var browserZone = 'list';     // 'list' | 'header' | 'settings' | 'about' | 'logview'
    var headerFocus = 2;          // 0..3
    var bsFocus = 0;
    var rootItems = [];
    var scanningStorages = false;
    var pendingDirectory = null;
    var navStack = [];
    var currentItems = [];
    var focusIdx = 0;
    var topRow = 0;
    var activeCardRect = null;
    var renderedStartIdx = -1;
    var renderedEndIdx = -1;
    var renderedViewMode = '';
    var renderedZone = '';

    // Preview state
    var previewTimer = null;
    var previewFreezeTimer = null;
    var previewCloseTimer = null;
    var activeTileImg = null;
    var avPreviewActive = false;
    var previewGen = 0;
    var previewMetaCache = {};

    // Playlist (video or audio)
    var playlist = [];
    var playlistIdx = -1;

    // Photo viewer state
    var photoList = [];
    var photoIdx = -1;
    var photoRot = 0;
    var photoGen = 0;
    var photoOsdTimer = null;
    var slideshowTimer = null;
    var slideshowActive = false;

    // AVPlay player state
    var playerState = 'idle';
    var playerGeneration = 0;
    var currentFile = null;
    var currentPathTried = [];
    var currentPathAttempt = 0;
    var durationMs = 0;
    var positionMs = 0;
    var seekTargetMs = null; // Only the timeline uses unconfirmed seek targets.
    var audioTracks = [];
    var audioIdx = -1;
    var subTracks = [];
    var subIdx = -1;

    // Timeline scrubbing & async AVPlay seek coordination
    var scrubbing = false;
    var scrubTargetMs = 0;
    var scrubTimer = null;
    var scrubStreak = 0;
    var lastScrubKeyTime = 0;
    var lastScrubDir = 0;
    var playerSeekSeq = 0;
    var lastClearedSeekSeq = 0;
    var avSeekInFlight = false;
    var pendingAvClose = false;
    var pendingAvOpenGen = 0;
    var pendingSeekAction = null;
    var pendingSeekKeepHidden = false;
    var pendingQueuedSeek = null;
    var currentSkipResume = false;
    var currentStartToast = '';

    // OSD focus
    var osdArea = 'bar';          // 'segments' | 'timeline' | 'bar' | 'settings'
    var segFocus = 0;
    var barFocus = PLAY_BTN_IDX;
    var setFocus = 0;

    function $(id) { return document.getElementById(id); }
    function attempt(fn) { try { return fn(); } catch (e) { return undefined; } }
    function av() { return (typeof webapis !== 'undefined' && webapis.avplay) ? webapis.avplay : null; }

    function setClass(node, cls, on) {
        if (!node) return;
        var parts = (node.className || '').split(/\s+/);
        var out = [];
        for (var i = 0; i < parts.length; i++) if (parts[i] && parts[i] !== cls) out.push(parts[i]);
        if (on) out.push(cls);
        node.className = out.join(' ');
    }

    function logDiag(msg, summary) {
        var line = summary || msg;
        probe.logs.push(line);
        if (probe.logs.length > 60) probe.logs.shift();
        if (el.statusBar) el.statusBar.textContent = msg;
        try { console.log('[Tizen24MP] ' + line); } catch (e) {}
    }

    function formatDiagTimestamp(d) {
        return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) +
            ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds());
    }

    function errText(err) {
        // Native error messages may contain the full USB path.
        var code = err && typeof err === 'object' ? (err.name || err.code) : err;
        if (typeof code === 'number') return String(code);
        if (typeof code === 'string' && /^(?:[A-Z0-9_]+|[A-Za-z]+Error|Error)$/.test(code)) return code;
        return 'unknown';
    }

    function diagFormat(item) {
        var ext = getExt(item.name);
        return 'ext=' + (VIDEO_EXTS[ext] === 1 || AUDIO_EXTS[ext] === 1 || IMAGE_EXTS[ext] === 1 ? ext : '?');
    }

    function trimDiagLogEntries(entries) {
        while (entries.length > MAX_DIAG_ENTRIES) entries.shift();
        var total = 2;
        for (var i = 0; i < entries.length; i++) total += entries[i].length + 4;
        while (entries.length > 1 && total > MAX_DIAG_CHARS) {
            var dropped = entries.shift();
            total -= (dropped.length + 4);
        }
    }

    function diagStorageError(err) {
        probe.diagLogStorageOk = false;
        probe.diagLogLastError = err === 'readback mismatch' ? err : errText(err);
        return false;
    }

    function loadDiagLogEntries() {
        if (diagLogLoaded) return diagLogEntries;
        try {
            var raw = localStorage.getItem(DIAG_LOG_KEY);
            if (raw !== null) {
                var parsed = JSON.parse(raw);
                if (!Array.isArray(parsed)) throw new Error('Invalid log format');
                // Keep events collected while storage was unavailable.
                var previous = [];
                for (var i = 0; i < parsed.length; i++) {
                    if (typeof parsed[i] !== 'string') continue;
                    // Legacy exceptions can repeat a filename before the quoted
                    // field, including in lines partially redacted by 0.9.7.
                    var line = parsed[i].replace(/ (?:file|path|dir|reason)=".*$/, ' [redacted]');
                    if (/\[\w+_(?:ERR|WARN)\]/.test(line) &&
                            /\[redacted\]|Error: |file:|[\\/][^\s/]+[\\/]|\.[a-z0-9]{1,5}\b/i.test(line)) {
                        line = line.replace(/\] .*/, '] [redacted]');
                    }
                    if (line !== parsed[i]) diagLogDirty = true;
                    previous.push(line);
                }
                diagLogEntries = previous.concat(diagLogEntries);
                trimDiagLogEntries(diagLogEntries);
            }
            diagLogLoaded = true;
            probe.diagLogCount = diagLogEntries.length;
            probe.diagLogStorageOk = true;
            probe.diagLogLastError = '';
        } catch (e) {
            diagStorageError(e);
        }
        return diagLogEntries;
    }

    function flushDiagLog(verifyReadBack) {
        if (diagLogFlushTimer) { clearTimeout(diagLogFlushTimer); diagLogFlushTimer = null; }
        var entries = loadDiagLogEntries();
        if (!diagLogLoaded) return false;
        var json = JSON.stringify(entries);
        try {
            try {
                localStorage.setItem(DIAG_LOG_KEY, json);
            } catch (e) {
                if (entries.length < 2 || (e.name !== 'QuotaExceededError' && e.code !== 22)) throw e;
                entries = entries.slice(Math.ceil(entries.length / 2));
                json = JSON.stringify(entries);
                localStorage.setItem(DIAG_LOG_KEY, json);
            }
            if (verifyReadBack && localStorage.getItem(DIAG_LOG_KEY) !== json) {
                return diagStorageError('readback mismatch');
            }
        } catch (err) {
            return diagStorageError(err);
        }
        diagLogEntries = entries;
        diagLogDirty = false;
        probe.diagLogStorageOk = true;
        probe.diagLogLastError = '';
        probe.diagLogCount = entries.length;
        return true;
    }

    function scheduleDiagLogFlush() {
        if (diagLogFlushTimer) return;
        diagLogFlushTimer = setTimeout(function () {
            diagLogFlushTimer = null;
            if (diagLogDirty) flushDiagLog(false);
        }, DIAG_FLUSH_DELAY_MS);
    }

    function appendDiagLine(tag, msg, immediate) {
        var clean = String(msg).replace(/[\r\n\t]+/g, ' ');
        if (clean.length > 320) clean = clean.slice(0, 317) + '...';
        var line = formatDiagTimestamp(new Date()) + ' [' + tag + '] ' + clean;
        var entries = loadDiagLogEntries();
        entries.push(line);
        trimDiagLogEntries(entries);
        probe.diagLogCount = entries.length;
        diagLogDirty = true;
        try { console.log('[Tizen24MP:DIAG] ' + line); } catch (e) {}
        if (immediate) return flushDiagLog(false);
        scheduleDiagLogFlush();
        return true;
    }

    function recordDiag(tag, msg, immediate) {
        if (!diagLogEnabled) return;
        appendDiagLine(tag, msg, !!immediate);
    }

    function playContextStr() {
        if (!diagLogEnabled) return '';
        var p = av();
        var avSt = p ? (attempt(function () { return p.getState(); }) || '?') : 'none';
        return 'state=' + playerState + ' av=' + avSt +
            ' pos=' + formatTimeHMS(positionMs) + '/' + formatTimeHMS(durationMs) +
            (currentFile ? ' ' + diagFormat(currentFile) : '');
    }

    function clearDiagLog() {
        try {
            localStorage.removeItem(DIAG_LOG_KEY);
        } catch (e) {
            return diagStorageError(e);
        }
        lastClearedSeekSeq = playerSeekSeq;
        if (diagLogFlushTimer) { clearTimeout(diagLogFlushTimer); diagLogFlushTimer = null; }
        diagLogEntries = [];
        diagLogLoaded = true;
        diagLogDirty = false;
        probe.diagLogCount = 0;
        probe.diagLogStorageOk = true;
        probe.diagLogLastError = '';
        return true;
    }

    function setDiagLogEnabled(on) {
        var next = !!on;
        if (next === diagLogEnabled) return true;
        diagLogEnabled = next;
        if (!savePrefs()) {
            diagLogEnabled = !next;
            showToast(tr('diagPrefsErr'), 2600);
            return false;
        }
        probe.diagLogEnabled = diagLogEnabled;
        if (diagLogEnabled) {
            appendDiagLine('LOG', 'enabled v' + APP_VERSION + ' mode=' + mode, false);
            if (mode === 'player' && currentFile) {
                lastDiagHeartbeatAt = Date.now();
                appendDiagLine('PLAY', 'attached ' + playContextStr(), false);
            }
            var ok = flushDiagLog(true);
            showToast(ok ? tr('diagLogOnToast') : (tr('diagLogWriteErr') + (probe.diagLogLastError ? (': ' + probe.diagLogLastError) : '')), 2600);
            return ok;
        } else {
            if (loadDiagLogEntries().length) {
                appendDiagLine('LOG', 'disabled', true);
            }
            showToast(tr('diagLogOffToast'), 1800);
            return true;
        }
    }

    probe.getDiagLog = function () { return loadDiagLogEntries().slice(); };
    probe.exportDiagLog = function () { return loadDiagLogEntries().join('\n'); };
    probe.clearDiagLog = clearDiagLog;
    probe.flushDiagLog = function () { return flushDiagLog(true); };

    function showToast(text, ms) {
        if (!el.toast) return;
        el.toast.textContent = text;
        el.toast.style.display = 'block';
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            el.toast.style.display = 'none';
            toastTimer = null;
        }, ms || 2200);
    }

    function pad2(n) { return (n < 10 ? '0' : '') + n; }

    function formatTimeHMS(ms) {
        var sec = Math.max(0, Math.floor((ms || 0) / 1000));
        var h = Math.floor(sec / 3600);
        var m = Math.floor((sec % 3600) / 60);
        var s = sec % 60;
        return pad2(h) + ':' + pad2(m) + ':' + pad2(s);
    }

    function formatTimeShort(ms) {
        var sec = Math.max(0, Math.floor((ms || 0) / 1000));
        var h = Math.floor(sec / 3600);
        var m = Math.floor((sec % 3600) / 60);
        var s = sec % 60;
        return h > 0 ? (h + ':' + pad2(m) + ':' + pad2(s)) : (pad2(m) + ':' + pad2(s));
    }

    function formatDelta(deltaMs) {
        var sign = deltaMs >= 0 ? '+' : '-';
        var mins = Math.round(Math.abs(deltaMs) / 60000);
        if (mins === 0) {
            var secs = Math.round(Math.abs(deltaMs) / 1000);
            return secs < 5 ? tr('now') : (sign + secs + tr('secUnit'));
        }
        return sign + mins + tr('minUnit');
    }

    function formatSize(item) {
        if (!item) return '';
        if (item.isLargeFile) return tr('gt2gb');
        var bytes = item.size || 0;
        if (!bytes || bytes <= 0) return '';
        var gb = bytes / (1024 * 1024 * 1024);
        if (gb >= 1) return gb.toFixed(1) + ' ' + tr('gbUnit');
        var mb = bytes / (1024 * 1024);
        if (mb >= 1) return Math.round(mb) + ' ' + tr('mbUnit');
        return Math.round(bytes / 1024) + ' ' + tr('kbUnit');
    }

    function formatDate(raw) {
        if (!raw) return '';
        try {
            var d = new Date(raw);
            if (!isNaN(d.getTime())) return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear();
        } catch (e) {}
        return '';
    }

    function getExt(name) {
        var idx = (name || '').lastIndexOf('.');
        return idx > 0 ? name.slice(idx + 1).toLowerCase() : '';
    }

    function classifyMedia(name, contentType) {
        var e = getExt(name);
        if (VIDEO_EXTS[e]) return 'video';
        if (IMAGE_EXTS[e]) return 'image';
        if (AUDIO_EXTS[e]) return 'audio';
        if (contentType === 'VIDEO') return 'video';
        if (contentType === 'IMAGE') return 'image';
        if (contentType === 'AUDIO') return 'audio';
        return '';
    }

    function normUri(uri) {
        var s = String(uri || '');
        try { s = decodeURIComponent(s); } catch (e) {}
        while (s.length > 1 && s.charAt(s.length - 1) === '/') s = s.slice(0, -1);
        return s;
    }

    function parentOfUri(uri) {
        var s = normUri(uri);
        var idx = s.lastIndexOf('/');
        return idx > 0 ? s.slice(0, idx) : '';
    }

    function baseNameFromUri(uri) {
        var s = normUri(uri);
        var idx = s.lastIndexOf('/');
        return idx >= 0 ? s.slice(idx + 1) : s;
    }

    function findLabel(arr, id) {
        for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return pickLabel(arr[i]);
        return pickLabel(arr[0]);
    }

    function cycleArrayId(arr, currentId, dir) {
        var idx = 0;
        for (var i = 0; i < arr.length; i++) if (arr[i].id === currentId) { idx = i; break; }
        idx = (idx + (dir || 1) + arr.length) % arr.length;
        return arr[idx].id;
    }

    /* ── Persistence ──────────────────────────────────────────────── */
    function loadPrefs() {
        try {
            var raw = localStorage.getItem(PREFS_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (e) { return {}; }
    }

    function savePrefs() {
        try {
            localStorage.setItem(PREFS_KEY, JSON.stringify({
                lang: lang,
                mediaFilter: mediaFilter,
                viewMode: viewMode,
                previewMode: previewMode,
                sortMode: sortMode,
                osdSize: osdSize,
                lineStepIdx: lineStepIdx,
                seekStepIdx: seekStepIdx,
                repeatMode: repeatMode,
                fullScreen: fullScreen,
                diagLog: diagLogEnabled
            }));
            return true;
        } catch (e) { return false; }
    }

    function applyStaticLocale() {
        if (document.documentElement) document.documentElement.lang = lang;
        if (el.bsTitle) el.bsTitle.textContent = tr('bsTitle');
        if (el.bsFooter) el.bsFooter.textContent = tr('bsFooter');
        $('about-hint').textContent = tr('aboutHint');
        $('about-network').textContent = tr('aboutNetwork');
        $('about-close').textContent = tr('aboutClose');
        if (el.lvTitle) el.lvTitle.textContent = tr('lvTitle');
        if (el.lvFooter) el.lvFooter.textContent = tr('lvFooter');
        if (el.photoLoading) el.photoLoading.textContent = tr('loading');
        if (el.photoHint) el.photoHint.textContent = tr('photoHint');
        if (el.psTitleText) el.psTitleText.textContent = tr('settings');
    }

    function applyOsdSizeClass() {
        setClass(document.body, 'osd-normal', osdSize === 'normal');
        setClass(document.body, 'osd-mini', osdSize === 'mini');
    }

    function loadResumeMap() {
        if (resumeMapCache) return resumeMapCache;
        var raw;
        try {
            raw = localStorage.getItem(RESUME_KEY);
        } catch (e) {
            return null; // Retry a failed read before allowing any writes.
        }
        var parsed = raw === null ? {} : attempt(function () { return JSON.parse(raw); });
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            parsed = {};
            recordDiag('RESUME_WARN', 'Invalid resume history format', false);
        }
        resumeMapCache = parsed;
        return resumeMapCache;
    }

    function clearResumeMap() {
        try {
            localStorage.removeItem(RESUME_KEY);
        } catch (e) {
            return false;
        }
        resumeMapCache = {};
        return true;
    }

    function pruneResumeMap(map) {
        var keys = Object.keys(map);
        if (keys.length <= MAX_RESUME_ENTRIES) return;
        keys.sort(function (a, b) {
            var ta = (map[a] && map[a].at) || 0;
            var tb = (map[b] && map[b].at) || 0;
            return ta - tb;
        });
        var excess = keys.length - MAX_RESUME_ENTRIES;
        for (var i = 0; i < excess; i++) delete map[keys[i]];
    }

    function itemModifiedSec(item) {
        if (!item || !item.modified) return 0;
        var t = (new Date(item.modified)).getTime();
        if (isNaN(t) || t <= 0) return 0;
        return Math.floor(t / 1000);
    }

    function fileFingerprint(item) {
        if (!item) return '';
        var parts = [];
        if (typeof item.size === 'number' && !isNaN(item.size) && item.size !== 0) {
            parts.push('s' + Math.floor(item.size));
        }
        var msec = itemModifiedSec(item);
        if (msec > 0) parts.push('m' + msec);
        if (!parts.length && typeof item.durationMs === 'number' && !isNaN(item.durationMs) && item.durationMs > 0) {
            parts.push('d' + Math.floor(item.durationMs / 1000));
        }
        return parts.join('_');
    }

    function resumeKeys(item, map) {
        var s = normUri(item.uri);
        var rel = s.replace(/^(?:file:\/\/)?\/opt\/(?:storage\/usb\/[^\/]+|media\/USBDrive[^\/]*)/i, '');
        if (rel === s) return [s];
        var prefix = 'usb:' + rel + '|';
        var fp = fileFingerprint(item);
        var keys = [fp ? prefix + fp : s];

        // Content may supply either the size or the mtime missing from the
        // filesystem. Match older, partial keys only for an unambiguous file.
        var fsFp = item.fsFingerprint === undefined ? fp : item.fsFingerprint;
        if (item.fromFs && /^(s-?\d+|m\d+)$/.test(fsFp)) {
            var matches = Object.keys(map).filter(function (key) {
                if (key.indexOf(prefix) !== 0) return false;
                var parts = /^(s-?\d+)_(m\d+)$/.exec(key.slice(prefix.length));
                return parts && (parts[1] === fsFp || parts[2] === fsFp);
            });
            if (fsFp === fp) {
                if (matches.length === 1) keys.unshift(matches[0]);
            } else if (!matches.length || (matches.length === 1 && matches[0] === keys[0])) {
                keys.push(prefix + fsFp);
            }
        } else if (item.fsFingerprint === '' && fp) {
            // With neither attribute available offline, only the URI is stable.
            keys.unshift(s);
            // 0.9.6 could omit the Content size but still use its date or duration.
            var oldFp = fileFingerprint({ modified: item.modified, durationMs: item.durationMs });
            if (oldFp && oldFp !== fp) keys.push(prefix + oldFp);
        }
        if (keys[0] !== s) keys.push(s);
        return keys;
    }

    function saveResume(item, ms, dur) {
        if (!item || !item.uri) return;
        if (ms > 0 && dur < 30000) return;
        var map = loadResumeMap();
        if (!map) return;
        var keys = resumeKeys(item, map);
        var changed = false;
        for (var i = 0; i < keys.length; i++) {
            if (map[keys[i]] !== undefined) {
                delete map[keys[i]];
                changed = true;
            }
        }
        if (ms > 5000 && ms < dur - 15000) {
            map[keys[0]] = { pos: Math.floor(ms), dur: Math.floor(dur), at: Date.now() };
            pruneResumeMap(map);
            changed = true;
        }
        try {
            if (changed) localStorage.setItem(RESUME_KEY, JSON.stringify(map));
        } catch (e) {}
    }

    function getResumeObj(item) {
        if (!item || !item.uri) return null;
        var map = loadResumeMap();
        if (!map) return null;
        var keys = resumeKeys(item, map);
        var v = null;
        for (var i = 0; i < keys.length; i++) {
            var entry = map[keys[i]];
            if (entry && (!v || (entry.at || 0) > (v.at || 0))) v = entry;
        }
        if (!v) return null;
        return (typeof v === 'number') ? { pos: v, dur: 0 } : v;
    }

    function getResumePos(item) {
        var o = getResumeObj(item);
        return o ? (o.pos || 0) : 0;
    }

    /* ── Content API Directory Index (fixes Tizen 2.4 >2GB bug) ───── */
    function loadContentDirectoryMap(done) {
        contentDirMap = {};
        probe.contentDirCount = 0;
        contentDirsReady = false;
        brokenContentDirs = {};
        if (!probe.hasContent || typeof tizen.content.getDirectories !== 'function') {
            done();
            return;
        }
        var settled = false;
        var timer = setTimeout(function () {
            if (settled) return;
            settled = true;
            recordDiag('USB_WARN', 'content.getDirectories timeout (' + CONTENT_DIRS_TIMEOUT_MS + 'ms)', false);
            done();
        }, CONTENT_DIRS_TIMEOUT_MS);
        function finish() {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            done();
        }
        try {
            tizen.content.getDirectories(function (dirs) {
                if (settled) return;
                for (var i = 0; i < dirs.length; i++) {
                    var u = normUri(dirs[i].directoryURI);
                    if (u) contentDirMap[u] = dirs[i].id;
                }
                contentDirsReady = true;
                probe.contentDirCount = dirs.length;
                finish();
            }, function (err) {
                recordDiag('USB_WARN', 'content.getDirectories err=' + errText(err), false);
                finish();
            });
        } catch (e) {
            recordDiag('USB_WARN', 'content.getDirectories throw=' + errText(e), false);
            finish();
        }
    }

    /* ── Layout geometry ──────────────────────────────────────────── */
    function isGridView() { return viewMode === 'grid-lg' || viewMode === 'grid-sm'; }

    function getViewGeometry() {
        if (viewMode === 'list-lg') return { cols: 1, visibleRows: 11, rowH: 76, small: false };
        if (viewMode === 'list-sm') return { cols: 1, visibleRows: 16, rowH: 53, small: true };
        if (viewMode === 'grid-lg') return { cols: 4, visibleRows: 3, cellW: 440, cellH: 274, gapX: 16, gapY: 16, thumbH: 196, small: false };
        return { cols: 6, visibleRows: 4, cellW: 289, cellH: 204, gapX: 14, gapY: 14, thumbH: 136, small: true };
    }

    /* ── Transparent Cutout + Preview (Video AVPlay & Photo <img>) ── */
    function setBackdropHole(rect) {
        if (!rect) { setClass(document.body, 'preview-active', false); return; }
        var x = Math.max(0, Math.round(rect.x));
        var y = Math.max(0, Math.round(rect.y));
        var w = Math.max(0, Math.round(rect.w));
        var h = Math.max(0, Math.round(rect.h));

        el.bgTop.style.left = '0px'; el.bgTop.style.top = '0px';
        el.bgTop.style.width = '1920px'; el.bgTop.style.height = y + 'px';

        el.bgBottom.style.left = '0px'; el.bgBottom.style.top = (y + h) + 'px';
        el.bgBottom.style.width = '1920px'; el.bgBottom.style.height = Math.max(0, 1080 - y - h) + 'px';

        el.bgLeft.style.left = '0px'; el.bgLeft.style.top = y + 'px';
        el.bgLeft.style.width = x + 'px'; el.bgLeft.style.height = h + 'px';

        el.bgRight.style.left = (x + w) + 'px'; el.bgRight.style.top = y + 'px';
        el.bgRight.style.width = Math.max(0, 1920 - x - w) + 'px'; el.bgRight.style.height = h + 'px';

        setClass(document.body, 'preview-active', true);
    }

    function stopAndCloseAv(p) {
        if (!p) return;
        attempt(function () { p.stop(); });
        attempt(function () { p.close(); });
    }

    function requestAvClose() {
        if (avSeekInFlight) {
            pendingAvClose = true;
            pendingAvOpenGen = 0;
            pendingSeekAction = null;
            pendingQueuedSeek = null;
            return;
        }
        pendingAvClose = false;
        stopAndCloseAv(av());
    }

    function flushDeferredAvLifecycle() {
        if (pendingAvOpenGen && pendingAvOpenGen === playerGeneration && mode === 'player' && currentFile) {
            var openGen = pendingAvOpenGen;
            pendingAvOpenGen = 0;
            pendingAvClose = false;
            pendingSeekAction = null;
            pendingQueuedSeek = null;
            openCurrentAttemptNow(openGen);
            return true;
        }
        if (pendingAvClose) {
            pendingAvClose = false;
            pendingAvOpenGen = 0;
            pendingSeekAction = null;
            pendingQueuedSeek = null;
            avPreviewActive = false;
            stopAndCloseAv(av());
            if (mode === 'browser' && probe.previewStatus === 'busy') {
                schedulePreviewForFocused(false);
            }
            return true;
        }
        return false;
    }

    function closePreviewAvNow() {
        if (previewCloseTimer) { clearTimeout(previewCloseTimer); previewCloseTimer = null; }
        if (!avPreviewActive) return;
        avPreviewActive = false;
        requestAvClose();
    }

    function stopPreview(keepPlaceholder, deferAvClose) {
        previewGen++;
        if (previewTimer) { clearTimeout(previewTimer); previewTimer = null; }
        if (previewFreezeTimer) { clearTimeout(previewFreezeTimer); previewFreezeTimer = null; }
        probe.previewStatus = 'idle';

        setBackdropHole(null);
        setClass(el.previewWindow, 'live-hole', false);
        setClass(el.previewWindow, 'img-ready', false);
        if (el.previewImg) { el.previewImg.onload = null; el.previewImg.onerror = null; el.previewImg.removeAttribute('src'); }

        var liveCards = el.fileList ? el.fileList.getElementsByClassName('preview-live') : [];
        for (var i = liveCards.length - 1; i >= 0; i--) setClass(liveCards[i], 'preview-live', false);
        if (activeTileImg) {
            activeTileImg.onload = null;
            activeTileImg.onerror = null;
            activeTileImg.removeAttribute('src');
            activeTileImg = null;
        }
        var imgCards = el.fileList ? el.fileList.getElementsByClassName('img-live') : [];
        for (var j = imgCards.length - 1; j >= 0; j--) {
            var im = imgCards[j].getElementsByTagName('img')[0];
            if (im) { im.onload = null; im.onerror = null; im.removeAttribute('src'); }
            setClass(imgCards[j], 'img-live', false);
        }

        if (mode === 'browser' && avPreviewActive) {
            if (deferAvClose) {
                if (previewCloseTimer) clearTimeout(previewCloseTimer);
                previewCloseTimer = setTimeout(function () {
                    previewCloseTimer = null;
                    if (mode === 'browser') closePreviewAvNow();
                }, PREVIEW_CLOSE_DELAY_MS);
            } else {
                closePreviewAvNow();
            }
        } else if (!deferAvClose && previewCloseTimer) {
            clearTimeout(previewCloseTimer);
            previewCloseTimer = null;
        }
        if (!keepPlaceholder && el.previewBadge) el.previewBadge.style.display = 'none';
    }

    function getPreviewRect() {
        if (!isGridView()) return { x: 1338, y: 142, w: 524, h: 293 };
        return activeCardRect;
    }

    function updatePreviewInfo(item) {
        if (isGridView() || previewMode === 'off') return;
        if (!item) {
            el.previewPlaceholder.innerHTML = '';
            el.previewName.textContent = '';
            el.previewMeta.textContent = '';
            el.previewResumeWrap.style.display = 'none';
            el.previewHint.textContent = '';
            return;
        }
        el.previewName.textContent = item.name;
        el.previewResumeWrap.style.display = 'none';

        if (item.kind === 'dir') {
            el.previewPlaceholder.innerHTML = SVG.folderLg + '<div style="margin-top:12px;">' + tr('folder') + '</div>';
            el.previewMeta.textContent = tr('folderOpenMeta');
            el.previewHint.textContent = tr('folderHint');
            return;
        }
        if (item.kind === 'up') {
            el.previewPlaceholder.innerHTML = SVG.upLg + '<div style="margin-top:12px;">' + tr('upTitle') + '</div>';
            el.previewMeta.textContent = tr('upMeta');
            el.previewHint.textContent = '';
            return;
        }
        if (item.kind === 'drive') {
            el.previewPlaceholder.innerHTML = SVG.usbLg + '<div style="margin-top:12px;">' + tr('usbDrive') + '</div>';
            el.previewMeta.textContent = item.fullPath || '';
            el.previewHint.textContent = '';
            return;
        }

        var lines = [];
        lines.push(tr('format') + ': ' + getExt(item.name).toUpperCase());
        var sz = formatSize(item);
        if (sz) lines.push(tr('size') + ': ' + sz);
        var dt = formatDate(item.modified);
        if (dt) lines.push(tr('date') + ': ' + dt);

        if (item.kind === 'image') {
            el.previewPlaceholder.innerHTML = SVG.imageLg + '<div style="margin-top:12px;">' + tr('loadingPhoto') + '</div>';
            if (item.width && item.height) lines.push(tr('resolution') + ': ' + item.width + ' × ' + item.height);
            el.previewMeta.textContent = lines.join('\n');
            el.previewHint.textContent = tr('photoOpenHint');
            return;
        }

        if (item.kind === 'audio') {
            el.previewPlaceholder.innerHTML = SVG.audioLg + '<div style="margin-top:12px;">' + tr('audioFile') + '</div>';
            if (item.durationMs > 0) lines.push(tr('duration') + ': ' + formatTimeShort(item.durationMs));
            el.previewMeta.textContent = lines.join('\n');
            el.previewHint.textContent = tr('audioOpenHint');
            return;
        }

        // Video
        el.previewPlaceholder.innerHTML = SVG.videoLg + '<div style="margin-top:12px;">' + tr('previewIn1s') + '</div>';
        var cached = previewMetaCache[item.uri];
        var dur = item.durationMs || (cached ? cached.durationMs : 0);
        if (item.width && item.height) lines.push(tr('resolution') + ': ' + item.width + ' × ' + item.height);
        if (dur > 0) lines.push(tr('duration') + ': ' + formatTimeHMS(dur));
        if (cached && cached.audioCount) {
            lines.push(tr('audioTracksLabel') + ': ' + cached.audioCount + (cached.subCount ? ('  |  ' + tr('subtitles') + ': ' + cached.subCount) : ''));
        }
        el.previewMeta.textContent = lines.join('\n');

        var res = getResumeObj(item);
        if (res && res.pos > 0) {
            var d = res.dur || dur;
            var pct = d > 0 ? Math.min(100, Math.round((res.pos / d) * 100)) : 0;
            el.previewResumeFill.style.width = pct + '%';
            el.previewResumeText.textContent = tr('stoppedAt') + formatTimeShort(res.pos) + (d > 0 ? (' (' + pct + '%)') : '');
            el.previewResumeWrap.style.display = 'block';
        }
        el.previewHint.textContent = tr('videoOpenHint');
    }

    function schedulePreviewForFocused(deferAvClose) {
        stopPreview(true, !!deferAvClose);
        var item = (browserZone === 'list') ? currentItems[focusIdx] : null;
        updatePreviewInfo(item);

        if (document.hidden || pendingDirectory || scanningStorages || mode !== 'browser' || browserZone !== 'list' || previewMode === 'off' || !item) return;

        // Photo preview via <img>
        if (item.kind === 'image') {
            var myGenImg = ++previewGen;
            previewTimer = setTimeout(function () {
                previewTimer = null;
                if (document.hidden || myGenImg !== previewGen || mode !== 'browser' || browserZone !== 'list') return;
                startPhotoPreview(item, myGenImg);
            }, PHOTO_PREVIEW_DELAY_MS);
            return;
        }

        // Video preview via AVPlay
        if (item.kind === 'video') {
            var rect = getPreviewRect();
            if (!rect || rect.w < 40 || rect.h < 40) return;
            var myGen = ++previewGen;
            previewTimer = setTimeout(function () {
                previewTimer = null;
                if (document.hidden || myGen !== previewGen || mode !== 'browser' || browserZone !== 'list') return;
                startHardwarePreview(item, rect, myGen);
            }, PREVIEW_DELAY_MS);
        }
    }

    function startPhotoPreview(item, myGen) {
        probe.previewStatus = 'loading-img';
        if (!isGridView()) {
            var loaded = false;
            var onPreviewLoad = function () {
                if (loaded || myGen !== previewGen || mode !== 'browser') return;
                loaded = true;
                probe.previewStatus = 'img';
                if (!item.width && el.previewImg.naturalWidth) {
                    item.width = el.previewImg.naturalWidth;
                    item.height = el.previewImg.naturalHeight;
                    updatePreviewInfo(item);
                }
                setClass(el.previewWindow, 'img-ready', true);
                el.previewBadge.textContent = item.width ? (item.width + '×' + item.height) : tr('photoBadge');
                el.previewBadge.style.display = 'block';
            };
            el.previewImg.onload = onPreviewLoad;
            el.previewImg.onerror = function () {
                if (loaded || myGen !== previewGen) return;
                loaded = true;
                probe.previewStatus = 'img-err';
                recordDiag('PREVIEW_ERR', 'img preview fail ' + diagFormat(item), false);
                el.previewPlaceholder.innerHTML = SVG.imageLg + '<div style="margin-top:12px;">' + tr('photoOpenErr') + '</div>';
            };
            el.previewImg.src = item.uri;
            if (el.previewImg.complete && el.previewImg.naturalWidth > 0) onPreviewLoad();
        } else {
            var focused = el.fileList.getElementsByClassName('focused')[0];
            if (!focused) return;
            var im = focused.getElementsByTagName('img')[0];
            if (!im) return;
            activeTileImg = im;
            var tileLoaded = false;
            var onTileLoad = function () {
                if (tileLoaded || myGen !== previewGen || mode !== 'browser') return;
                tileLoaded = true;
                probe.previewStatus = 'img';
                setClass(focused, 'img-live', true);
            };
            im.onload = onTileLoad;
            im.onerror = function () {
                if (tileLoaded || myGen !== previewGen) return;
                tileLoaded = true;
                probe.previewStatus = 'img-err';
                recordDiag('PREVIEW_ERR', 'tile img fail ' + diagFormat(item), false);
            };
            im.src = item.uri;
            if (im.complete && im.naturalWidth > 0) onTileLoad();
        }
    }

    function seekBeforePlay(p, target, item, done) {
        var settled = false;
        var callbackReceived = false;
        var seq = ++playerSeekSeq;
        avSeekInFlight = true;
        var timer = setTimeout(function () {
            if (settled) return;
            settled = true;
            if (seq === playerSeekSeq) avSeekInFlight = false;
            if (seq > lastClearedSeekSeq) recordDiag('SEEK_WARN', 'seekBeforePlay timeout target=' + formatTimeHMS(target) + ' ' + diagFormat(item), true);
            if (flushDeferredAvLifecycle()) return;
            done(false);
        }, 3000);
        var finish = function (ok) {
            callbackReceived = true;
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            if (seq === playerSeekSeq) avSeekInFlight = false;
            if (flushDeferredAvLifecycle()) return;
            done(ok);
        };
        try {
            p.seekTo(target, function () { finish(true); }, function (err) {
                if (settled) return;
                if (seq > lastClearedSeekSeq) recordDiag('SEEK_WARN', 'seekBeforePlay fail target=' + formatTimeHMS(target) + ' ' + diagFormat(item) + ' err=' + errText(err), true);
                finish(false);
            });
        } catch (e) {
            recordDiag('SEEK_WARN', 'seekBeforePlay throw target=' + formatTimeHMS(target) + ' err=' + errText(e), true);
            if (!callbackReceived) finish(false);
        }
    }

    function startHardwarePreview(item, rect, myGen) {
        var p = av();
        if (!p) return;
        if (avSeekInFlight) {
            probe.previewStatus = 'busy';
            return;
        }
        probe.previewStatus = 'opening';
        if (!isGridView()) {
            el.previewPlaceholder.innerHTML = SVG.videoLg + '<div style="margin-top:12px;">' + tr('loadingPreview') + '</div>';
        }

        closePreviewAvNow();

        var gotFirst = false;
        function failPreview(status, detail) {
            if (myGen !== previewGen) return;
            stopPreview();
            probe.previewStatus = status;
            recordDiag('PREVIEW_ERR', detail + ' ' + diagFormat(item), false);
            if (!isGridView()) el.previewPlaceholder.innerHTML = SVG.videoLg + '<div style="margin-top:12px;">' + tr('previewUnavailable') + '</div>';
        }
        try {
            avPreviewActive = true;
            p.open(item.uri);
            attempt(function () { p.setDisplayRect(rect.x, rect.y, rect.w, rect.h); });
            attempt(function () { p.setDisplayMethod('PLAYER_DISPLAY_MODE_LETTER_BOX'); });
            p.setListener({
                oncurrentplaytime: function () {
                    if (myGen !== previewGen || mode !== 'browser') return;
                    if (!gotFirst) {
                        gotFirst = true;
                        var revealPreview = function () {
                            if (myGen !== previewGen || mode !== 'browser') return;
                            probe.previewStatus = (previewMode === 'live') ? 'live' : 'frame';
                            setBackdropHole(rect);
                            if (!isGridView()) {
                                setClass(el.previewWindow, 'live-hole', true);
                                el.previewBadge.textContent = (previewMode === 'live') ? tr('previewLiveBadge') : tr('previewFrameBadge');
                                el.previewBadge.style.display = 'block';
                            } else {
                                var focused = el.fileList.getElementsByClassName('focused')[0];
                                if (focused) setClass(focused, 'preview-live', true);
                            }
                        };
                        if (previewMode === 'frame') {
                            // Keep tile covered while first frame decodes, freeze via pause(), then reveal static frame.
                            probe.previewStatus = 'freezing';
                            previewFreezeTimer = setTimeout(function () {
                                previewFreezeTimer = null;
                                if (myGen !== previewGen || mode !== 'browser') return;
                                attempt(function () { p.pause(); });
                                revealPreview();
                            }, 180);
                        } else {
                            revealPreview();
                        }
                    }
                },
                onstreamcompleted: function () {
                    if (myGen !== previewGen || document.hidden || mode !== 'browser') return;
                    if (gotFirst && previewMode === 'live') startHardwarePreview(item, rect, ++previewGen);
                },
                onerror: function (err) {
                    failPreview('error', 'avplay onerror=' + errText(err));
                }
            });

            p.prepareAsync(function () {
                if (myGen !== previewGen || document.hidden || mode !== 'browser') return;
                var dur = attempt(function () { return p.getDuration(); }) || 0;
                function playPreview() {
                    if (myGen !== previewGen || document.hidden || mode !== 'browser') return;
                    // On Tizen 2.4 AVPlay, play() MUST be called before setSpeed(2); calling setSpeed(2) in READY freezes MKV playback.
                    // Trick-play speed 2x also mutes audio automatically, which is intentional in both 'live' and 'frame' warm-up.
                    try {
                        p.play();
                    } catch (playErr) {
                        failPreview('error', 'play throw=' + errText(playErr));
                        return;
                    }
                    attempt(function () { p.setSpeed(2); });
                    if (!isGridView()) {
                        var tracks = attempt(function () { return p.getTotalTrackInfo(); }) || [];
                        var ac = 0, sc = 0;
                        for (var i = 0; i < tracks.length; i++) {
                            if (tracks[i].type === 'AUDIO') ac++;
                            else if (tracks[i].type === 'TEXT' || tracks[i].type === 'SUBTITLE') sc++;
                        }
                        previewMetaCache[item.uri] = { durationMs: dur, audioCount: ac, subCount: sc };
                        updatePreviewInfo(item);
                    }
                }

                var resPos = getResumePos(item);
                var target = resPos > 5000 ? resPos : (dur > 60000 ? Math.floor(dur * 0.12) : Math.floor(dur * 0.2));
                if (target > 1000 && dur > 0 && target < dur - 5000) seekBeforePlay(p, target, item, playPreview);
                else playPreview();
            }, function (prepErr) {
                failPreview('prep-error', 'prepare fail=' + errText(prepErr));
            });
        } catch (e) {
            failPreview('threw', 'open throw=' + errText(e));
        }
    }

    /* ── USB Discovery & Hybrid Directory Loader (>2GB MKV + Photos) ─ */
    function sortEntries(dirs, files) {
        function cmpName(a, b) {
            var an = a.name.toLowerCase(), bn = b.name.toLowerCase();
            return an < bn ? -1 : (an > bn ? 1 : 0);
        }
        function timeOf(x) {
            if (!x.modified) return 0;
            var t = (new Date(x.modified)).getTime();
            return isNaN(t) ? 0 : t;
        }
        function sizeKey(x) {
            var s = x.size || 0;
            if (!x.isLargeFile) return s;
            if (s < 0) return s >>> 0;
            return 2147483648 + s;
        }

        if (sortMode === 'name-desc') {
            dirs.sort(function (a, b) { return cmpName(b, a); });
            files.sort(function (a, b) { return cmpName(b, a); });
        } else if (sortMode === 'date-desc') {
            dirs.sort(cmpName);
            files.sort(function (a, b) { return (timeOf(b) - timeOf(a)) || cmpName(a, b); });
        } else if (sortMode === 'size-desc') {
            dirs.sort(cmpName);
            files.sort(function (a, b) { return (sizeKey(b) - sizeKey(a)) || cmpName(a, b); });
        } else {
            dirs.sort(cmpName);
            files.sort(cmpName);
        }
    }

    function rebuildCurrentFolderView(preserveScroll) {
        if (!navStack.length) return;
        var cur = navStack[navStack.length - 1];
        var filtered = [];
        var vids = [], imgs = [], auds = [];
        for (var i = 0; i < cur.allFiles.length; i++) {
            var f = cur.allFiles[i];
            if (mediaFilter !== 'all' && f.kind !== mediaFilter) continue;
            filtered.push(f);
            if (f.kind === 'video') vids.push(f);
            else if (f.kind === 'image') imgs.push(f);
            else if (f.kind === 'audio') auds.push(f);
        }
        sortEntries(cur.dirs, filtered);
        sortEntries([], vids);
        sortEntries([], imgs);
        sortEntries([], auds);

        var showUp = (navStack.length > 1 || rootItems.length > 1);
        cur.items = (showUp ? [{ kind: 'up', name: tr('upItem') }] : []).concat(cur.dirs).concat(filtered);
        cur.videos = vids;
        cur.images = imgs;
        cur.audios = auds;
        currentItems = cur.items;
        focusIdx = Math.min(focusIdx, Math.max(0, currentItems.length - 1));
        if (!preserveScroll) topRow = 0;
        var stats = tr('statFolders') + ': ' + cur.dirs.length + ', ' + tr('statVideos') + ': ' + vids.length + ', ' + tr('statPhotos') + ': ' + imgs.length + ', ' + tr('statAudios') + ': ' + auds.length + '   |   ' + tr('statHint');
        logDiag(cur.title + ' — ' + stats, stats);
        renderBrowser();
    }

    function cancelPendingDirectory() {
        if (pendingDirectory && pendingDirectory.cancel) pendingDirectory.cancel();
        pendingDirectory = null;
    }

    function scanStorages() {
        if (scanningStorages) return;
        cancelPendingDirectory();
        stopPreview();
        rootItems = [];
        navStack = [];
        currentItems = [];
        previewMetaCache = {};
        el.currentPath.textContent = tr('searchingUsb');

        if (!probe.hasFilesystem) {
            logDiag(tr('fsUnavailable'));
            recordDiag('USB_ERR', 'tizen.filesystem unavailable', true);
            renderBrowser();
            return;
        }

        scanningStorages = true;
        renderBrowser();
        loadContentDirectoryMap(function () {
            var resolvedStarted = false;
            var listTimer = null;
            function resolveNames(names) {
                if (resolvedStarted) return;
                resolvedStarted = true;
                if (listTimer) { clearTimeout(listTimer); listTimer = null; }
                var unique = [], seen = {};
                for (var i = 0; i < names.length; i++) {
                    if (names[i] && !seen[names[i]]) { seen[names[i]] = 1; unique.push(names[i]); }
                }
                if (!unique.length) { renderRoots(); return; }
                var pending = unique.length;
                var rootsDone = false;
                var resolveTimer = setTimeout(function () {
                    if (rootsDone) return;
                    rootsDone = true;
                    recordDiag('USB_WARN', 'filesystem.resolve timeout pending=' + pending, false);
                    renderRoots();
                }, SCAN_TIMEOUT_MS);
                function onOneDone() {
                    if (rootsDone) return;
                    if (--pending <= 0) {
                        rootsDone = true;
                        clearTimeout(resolveTimer);
                        renderRoots();
                    }
                }
                for (var j = 0; j < unique.length; j++) {
                    (function (label) {
                        try {
                            tizen.filesystem.resolve(label, function (dir) {
                                if (rootsDone) return;
                                var uri = attempt(function () { return dir.toURI(); }) || '';
                                rootItems.push({
                                    kind: 'drive',
                                    label: label,
                                    name: 'USB: ' + label + ' (' + dir.fullPath + ')',
                                    fullPath: dir.fullPath,
                                    uri: uri,
                                    dir: dir
                                });
                                onOneDone();
                            }, onOneDone, 'r');
                        } catch (ex) { onOneDone(); }
                    })(unique[j]);
                }
            }

            listTimer = setTimeout(function () {
                listTimer = null;
                recordDiag('USB_WARN', 'listStorages timeout, falling back to STATIC_ROOTS', false);
                resolveNames(STATIC_ROOTS);
            }, SCAN_TIMEOUT_MS);
            try {
                tizen.filesystem.listStorages(function (storages) {
                    var externalNames = [];
                    for (var i = 0; i < storages.length; i++) {
                        if (storages[i].type === 'EXTERNAL' && storages[i].state === 'MOUNTED') {
                            externalNames.push(storages[i].label);
                        }
                    }
                    resolveNames(externalNames.length ? externalNames : STATIC_ROOTS);
                }, function (err) {
                    recordDiag('USB_WARN', 'listStorages err=' + errText(err), false);
                    resolveNames(STATIC_ROOTS);
                });
            } catch (e) {
                recordDiag('USB_WARN', 'listStorages throw=' + errText(e), false);
                resolveNames(STATIC_ROOTS);
            }
        });
    }

    function renderRoots() {
        scanningStorages = false;
        rootItems.sort(function (a, b) { return a.label < b.label ? -1 : (a.label > b.label ? 1 : 0); });
        recordDiag('USB', 'scan done drives=' + rootItems.length + ' contentDirs=' + probe.contentDirCount, false);
        currentItems = rootItems.slice();
        focusIdx = 0;
        topRow = 0;
        browserZone = 'list';
        el.currentPath.textContent = tr('usbDrives') + ' (' + currentItems.length + ')';
        renderBrowser();

        if (rootItems.length === 1) {
            openDirectory(rootItems[0].dir, 'USB (' + rootItems[0].label + ')', rootItems[0].uri);
        }
    }

    function openDirectory(dirObj, title, knownUri) {
        stopPreview();
        cancelPendingDirectory();
        var request = { previousPath: el.currentPath.textContent, cancel: null };
        pendingDirectory = request;
        el.currentPath.textContent = tr('readingDir') + (title || dirObj.fullPath) + '...';
        var dirUri = normUri(knownUri || attempt(function () { return dirObj.toURI(); }) || '');
        var contentDirId = contentDirMap[dirUri] || null;
        if (contentDirId && brokenContentDirs[contentDirId]) contentDirId = null;

        var dirs = [];
        var byName = {}; // lowercase name -> merged file object
        var allFiles = [];
        var pending = contentDirId ? 2 : 1;
        var receivedList = false;
        var fsSucceeded = false;
        var fsHadBrokenEntry = false;
        var fsSettled = false;
        var contentSettled = !contentDirId;
        var contentTimedOut = false;
        var contentHadMorePages = false;
        var readError = '';
        var readCode = '';
        var fsTimer = null;
        var contentTimer = null;

        function clearReadTimers() {
            if (fsTimer) { clearTimeout(fsTimer); fsTimer = null; }
            if (contentTimer) { clearTimeout(contentTimer); contentTimer = null; }
        }
        request.cancel = clearReadTimers;

        function mergeFile(entry) {
            if (!entry || !entry.name) return;
            var key = entry.name.toLowerCase();
            var prev = byName[key];
            if (!prev) {
                byName[key] = entry;
                allFiles.push(entry);
            } else {
                // Preserve the original filesystem fingerprint before filling metadata gaps.
                var fs = entry.fromFs ? entry : prev;
                if (fs.fromFs && (!fs.size || !fs.modified) && prev.fsFingerprint === undefined) {
                    prev.fsFingerprint = fileFingerprint(fs);
                }
                if (entry.fromFs) {
                    prev.fromFs = true;
                    prev.isLargeFile = false;
                    if (entry.size > 0) prev.size = entry.size;
                    if (entry.uri) prev.uri = entry.uri;
                    if (entry.modified) prev.modified = entry.modified;
                } else if (prev.size <= 0 && entry.size) {
                    prev.size = entry.size;
                }
                if (entry.durationMs && !prev.durationMs) prev.durationMs = entry.durationMs;
                if (entry.width && !prev.width) { prev.width = entry.width; prev.height = entry.height; }
                if (entry.modified && !prev.modified) prev.modified = entry.modified;
                if (entry.fullPath && (entry.fromFs || !prev.fullPath)) prev.fullPath = entry.fullPath;
            }
        }

        function finish(source, err) {
            if (pendingDirectory !== request) return;
            if (source === 'fs') {
                if (fsSettled) return;
                fsSettled = true;
                if (fsTimer) { clearTimeout(fsTimer); fsTimer = null; }
            } else if (source === 'content') {
                if (contentSettled) return;
                contentSettled = true;
                if (contentTimer) { clearTimeout(contentTimer); contentTimer = null; }
            }
            if (err) {
                readError = err.message || err.name || String(err);
                readCode = source + ' ' + (err === 'content.find timeout' || err === 'filesystem.listFiles timeout' ? 'timeout' : errText(err));
            }
            if (--pending > 0) return;
            clearReadTimers();
            pendingDirectory = null;
            if (!receivedList) {
                el.currentPath.textContent = request.previousPath;
                renderBrowser();
                var label = title || dirObj.fullPath;
                var message = tr('dirReadErr') + ' «' + label + '»' + (readError ? ': ' + readError : '');
                logDiag(message, readCode || tr('dirReadErr'));
                recordDiag('DIR_ERR', 'read failed err=' + readCode, true);
                showToast(message);
                return;
            }

            var vids = 0, imgs = 0, auds = 0, largeCount = 0;
            for (var i = 0; i < allFiles.length; i++) {
                // Only mark content-only videos as >2GB when filesystem listing itself succeeded and skipped them.
                allFiles[i].isLargeFile = !allFiles[i].fromFs && fsSucceeded && allFiles[i].kind === 'video';
                if (allFiles[i].kind === 'video') vids++;
                else if (allFiles[i].kind === 'image') imgs++;
                else if (allFiles[i].kind === 'audio') auds++;
                if (allFiles[i].isLargeFile) largeCount++;
            }
            probe.lastDirStats = { title: title, dirs: dirs.length, videos: vids, images: imgs, audios: auds, largeCount: largeCount, usedContentApi: !!contentDirId && !contentTimedOut };

            var showUp = (navStack.length > 0 || rootItems.length > 1);
            navStack.push({
                title: title || dirObj.fullPath,
                dir: dirObj,
                dirUri: dirUri,
                dirs: dirs,
                allFiles: allFiles,
                items: [],
                videos: [],
                images: [],
                audios: [],
                focusIdx: 0,
                topRow: 0
            });
            el.currentPath.textContent = title || dirObj.fullPath;
            browserZone = 'list';
            focusIdx = showUp ? 1 : 0;
            topRow = 0;
            rebuildCurrentFolderView();
            if (readError && (!contentTimedOut || !fsSucceeded || fsHadBrokenEntry || contentHadMorePages)) {
                logDiag(tr('dirPartialLog') + readError, readCode);
                recordDiag('DIR_WARN', 'partial read err=' + readCode + ' fsOk=' + (fsSucceeded ? 1 : 0) + ' broken=' + (fsHadBrokenEntry ? 1 : 0), true);
                showToast(tr('dirPartialToast'));
            }
        }

        function armContentTimeout() {
            if (contentTimer) { clearTimeout(contentTimer); contentTimer = null; }
            if (contentSettled) return;
            var timeoutMs = (fsSettled && fsSucceeded && !fsHadBrokenEntry)
                ? CONTENT_FIND_TIMEOUT_MS
                : CONTENT_FIND_LARGE_TIMEOUT_MS;
            contentTimer = setTimeout(function () {
                contentTimer = null;
                if (pendingDirectory !== request || contentSettled) return;
                contentTimedOut = true;
                if (contentDirId) brokenContentDirs[contentDirId] = 1;
                finish('content', 'content.find timeout');
            }, timeoutMs);
        }

        fsTimer = setTimeout(function () {
            fsTimer = null;
            if (pendingDirectory !== request || fsSettled) return;
            finish('fs', 'filesystem.listFiles timeout');
        }, FS_LIST_TIMEOUT_MS);

        // Source A: tizen.filesystem.listFiles (subfolders + <2GB files; safely skips broken >2GB stat entries)
        try {
            dirObj.listFiles(function (files) {
                if (pendingDirectory !== request || fsSettled) return;
                receivedList = true;
                fsSucceeded = true;
                for (var i = 0; i < files.length; i++) {
                    var f = files[i];
                    var fname = attempt(function () { return f.name; });
                    if (!fname) { fsHadBrokenEntry = true; continue; }
                    if (fname.charAt(0) === '.' || HIDDEN_DIRS[fname]) continue;
                    var isDir = attempt(function () { return f.isDirectory; });
                    if (isDir) {
                        var subUri = attempt(function () { return f.toURI(); }) || '';
                        dirs.push({
                            kind: 'dir',
                            name: fname,
                            fullPath: attempt(function () { return f.fullPath; }) || '',
                            uri: subUri,
                            modified: attempt(function () { return f.modified; }) || null,
                            file: f
                        });
                    } else {
                        var furi = attempt(function () { return f.toURI(); }) || '';
                        if (!furi || furi === 'file://undefined') { fsHadBrokenEntry = true; continue; }
                        var kind = classifyMedia(fname, '');
                        if (!kind) continue;
                        mergeFile({
                            kind: kind,
                            name: fname,
                            fullPath: attempt(function () { return f.fullPath; }) || '',
                            uri: furi,
                            size: attempt(function () { return f.fileSize; }) || 0,
                            isLargeFile: false,
                            fromFs: true,
                            durationMs: 0,
                            width: 0,
                            height: 0,
                            modified: attempt(function () { return f.modified; }) || null
                        });
                    }
                }
                finish('fs');
                if (!contentSettled && !fsHadBrokenEntry) armContentTimeout();
            }, function (err) { finish('fs', err); });
        } catch (e) {
            finish('fs', e);
        }

        // Source B includes files that the filesystem API cannot stat on this TV.
        function readContentPage(offset) {
            var pageSize = 2000;
            armContentTimeout();
            try {
                tizen.content.find(function (citems) {
                    if (pendingDirectory !== request || contentSettled) return;
                    receivedList = true;
                    for (var k = 0; k < citems.length; k++) {
                        var c = citems[k];
                        if (!c || !c.contentURI) continue;
                        if (parentOfUri(c.contentURI) !== dirUri) continue;
                        var cname = baseNameFromUri(c.contentURI);
                        if (!cname || cname.charAt(0) === '.') continue;
                        var ckind = classifyMedia(cname, c.type);
                        if (!ckind) continue;
                        var alreadyFromFs = byName[cname.toLowerCase()] && byName[cname.toLowerCase()].fromFs;
                        mergeFile({
                            kind: ckind,
                            name: cname,
                            fullPath: normUri(c.contentURI).replace(/^file:\/\//, ''),
                            uri: c.contentURI,
                            size: c.size || 0,
                            // If filesystem skipped it, on 32-bit Tizen 2.4 it's a >=2GB file (size is 32-bit wrapped)
                            isLargeFile: !alreadyFromFs && ckind === 'video',
                            fromFs: false,
                            durationMs: c.duration || 0,
                            width: c.width || 0,
                            height: c.height || 0,
                            modified: c.modifiedDate || null
                        });
                    }
                    if (citems.length === pageSize) {
                        contentHadMorePages = true;
                        readContentPage(offset + citems.length);
                    } else {
                        finish('content');
                    }
                }, function (err) { finish('content', err); }, contentDirId, null, null, pageSize, offset);
            } catch (e) {
                finish('content', e);
            }
        }
        if (contentDirId) readContentPage(0);
    }

    function goBackDirectory() {
        stopPreview();
        if (navStack.length > 1) {
            navStack.pop();
            var prev = navStack[navStack.length - 1];
            el.currentPath.textContent = prev.title;
            focusIdx = prev.focusIdx;
            topRow = prev.topRow;
            rebuildCurrentFolderView(true);
            return true;
        }
        if (navStack.length === 1 && rootItems.length > 1) {
            navStack.pop();
            currentItems = rootItems.slice();
            focusIdx = 0;
            topRow = 0;
            el.currentPath.textContent = tr('usbDrives') + ' (' + currentItems.length + ')';
            renderBrowser();
            return true;
        }
        return false;
    }

    /* ── Browser Rendering ────────────────────────────────────────── */
    function renderHeaderActions() {
        while (el.headerActions.firstChild) el.headerActions.removeChild(el.headerActions.firstChild);
        for (var i = 0; i < HEADER_BUTTONS.length; i++) {
            var hb = HEADER_BUTTONS[i];
            var btn = document.createElement('div');
            btn.className = 'hdr-btn' + (browserZone === 'header' && headerFocus === i ? ' focused' : '');
            var text = hb.id === 'filter' ? findLabel(MEDIA_FILTERS, mediaFilter) :
                       hb.id === 'view'   ? findLabel(VIEW_MODES, viewMode) : pickLabel(hb);
            btn.innerHTML = hb.icon + '<span>' + text + '</span>';
            el.headerActions.appendChild(btn);
        }
    }

    function getGridCardRect(idx, startIdx, g) {
        var relRow = Math.floor((idx - startIdx) / g.cols);
        var col = (idx - startIdx) % g.cols;
        var leftPx = col * (g.cellW + g.gapX);
        var topPx = relRow * (g.cellH + g.gapY);
        return { x: 56 + leftPx + 3, y: 140 + topPx + 3, w: g.cellW - 6, h: g.thumbH };
    }

    function moveBrowserFocus(newIdx) {
        if (!currentItems.length) return;
        if (newIdx < 0) newIdx = 0;
        if (newIdx >= currentItems.length) newIdx = currentItems.length - 1;
        if (newIdx === focusIdx && browserZone === 'list') return;

        var g = getViewGeometry();
        var focusRow = Math.floor(newIdx / g.cols);
        var needsScroll = (focusRow < topRow || focusRow >= topRow + g.visibleRows);
        var oldIdx = focusIdx;
        focusIdx = newIdx;

        if (needsScroll || renderedZone !== 'list' || renderedViewMode !== viewMode ||
            renderedStartIdx < 0 || newIdx < renderedStartIdx || newIdx >= renderedEndIdx) {
            renderBrowser(true);
            return;
        }

        var children = el.fileList.children;
        var oldNode = children[oldIdx - renderedStartIdx];
        var newNode = children[newIdx - renderedStartIdx];
        if (oldNode) setClass(oldNode, 'focused', false);
        if (newNode) setClass(newNode, 'focused', true);

        var item = currentItems[focusIdx];
        activeCardRect = (isGridView() && item && item.kind === 'video')
            ? getGridCardRect(focusIdx, renderedStartIdx, g)
            : null;

        schedulePreviewForFocused(true);
    }

    function renderBrowser(deferAvClose) {
        renderHeaderActions();
        while (el.fileList.firstChild) el.fileList.removeChild(el.fileList.firstChild);
        activeCardRect = null;

        var grid = isGridView();
        var showSidePreview = !grid && previewMode !== 'off';
        setClass(el.fileList, 'full-width', !showSidePreview);
        setClass(el.previewPane, 'visible', showSidePreview);

        if (!currentItems.length) {
            renderedStartIdx = -1;
            renderedEndIdx = -1;
            renderedViewMode = '';
            renderedZone = '';
            el.emptyMsg.textContent = scanningStorages
                ? tr('searchingUsb')
                : (!navStack.length
                    ? tr('noUsbDrives')
                    : (tr('noFilesFilter') + ' («' + findLabel(MEDIA_FILTERS, mediaFilter) + '»).'));
            el.emptyMsg.style.display = 'block';
            schedulePreviewForFocused(!!deferAvClose);
            return;
        }
        el.emptyMsg.style.display = 'none';

        if (focusIdx < 0) focusIdx = 0;
        if (focusIdx >= currentItems.length) focusIdx = currentItems.length - 1;

        var g = getViewGeometry();
        var focusRow = Math.floor(focusIdx / g.cols);
        if (focusRow < topRow) topRow = focusRow;
        if (focusRow >= topRow + g.visibleRows) topRow = focusRow - g.visibleRows + 1;

        var startIdx = topRow * g.cols;
        var endIdx = Math.min(currentItems.length, (topRow + g.visibleRows) * g.cols);
        renderedStartIdx = startIdx;
        renderedEndIdx = endIdx;
        renderedViewMode = viewMode;
        renderedZone = browserZone;

        if (!grid) {
            for (var i = startIdx; i < endIdx; i++) {
                var item = currentItems[i];
                var row = document.createElement('div');
                var isMedia = (item.kind === 'video' || item.kind === 'image' || item.kind === 'audio');
                var cls = 'file-row ' + (g.small ? 'size-small' : 'size-large') + (isMedia ? ' has-meta' : '');
                if (browserZone === 'list' && i === focusIdx) cls += ' focused';
                row.className = cls;
                row.style.top = ((i - startIdx) * g.rowH) + 'px';

                var ico = document.createElement('span');
                ico.className = 'row-icon';
                ico.innerHTML = item.kind === 'dir'   ? SVG.folderSm :
                                item.kind === 'up'    ? SVG.upSm :
                                item.kind === 'drive' ? SVG.usbSm :
                                item.kind === 'image' ? SVG.imageSm :
                                item.kind === 'audio' ? SVG.audioSm : SVG.videoSm;

                var nameSpan = document.createElement('span');
                nameSpan.className = 'file-name';
                nameSpan.textContent = item.name;

                row.appendChild(ico);
                row.appendChild(nameSpan);

                if (item.kind === 'video' || item.kind === 'image' || item.kind === 'audio') {
                    var pill = document.createElement('span');
                    pill.className = 'ext-pill' + (item.kind === 'image' ? ' pill-image' : (item.kind === 'audio' ? ' pill-audio' : ''));
                    pill.textContent = getExt(item.name).toUpperCase();
                    row.appendChild(pill);

                    var meta = document.createElement('span');
                    meta.className = 'file-meta';
                    var parts = [];
                    if (item.kind === 'video') {
                        var saved = getResumePos(item);
                        if (saved > 0) parts.push(tr('fromPrefix') + formatTimeShort(saved));
                        if (item.durationMs > 0) parts.push(formatTimeShort(item.durationMs));
                    } else if (item.kind === 'image' && item.width && item.height) {
                        parts.push(item.width + '×' + item.height);
                    } else if (item.kind === 'audio' && item.durationMs > 0) {
                        parts.push(formatTimeShort(item.durationMs));
                    }
                    var sz = formatSize(item);
                    if (sz) parts.push(sz);
                    meta.textContent = parts.join('  |  ');
                    row.appendChild(meta);
                }
                el.fileList.appendChild(row);
            }
        } else {
            for (var k = startIdx; k < endIdx; k++) {
                var it = currentItems[k];
                var relRow = Math.floor((k - startIdx) / g.cols);
                var col = (k - startIdx) % g.cols;
                var leftPx = col * (g.cellW + g.gapX);
                var topPx = relRow * (g.cellH + g.gapY);
                var isFocused = (browserZone === 'list' && k === focusIdx);

                var card = document.createElement('div');
                card.className = 'grid-card' + (g.small ? ' card-small' : '') + (isFocused ? ' focused' : '');
                card.style.left = leftPx + 'px';
                card.style.top = topPx + 'px';
                card.style.width = g.cellW + 'px';
                card.style.height = g.cellH + 'px';

                var thumb = document.createElement('div');
                thumb.className = 'tile-thumb';
                thumb.style.height = g.thumbH + 'px';
                thumb.style.lineHeight = g.thumbH + 'px';

                var iconWrap = document.createElement('div');
                iconWrap.className = 'tile-thumb-icon';
                iconWrap.style.marginTop = (g.small ? '-26px' : '-30px');
                iconWrap.innerHTML = it.kind === 'dir'   ? SVG.folderLg :
                                     it.kind === 'up'    ? SVG.upLg :
                                     it.kind === 'drive' ? SVG.usbLg :
                                     it.kind === 'image' ? SVG.imageLg :
                                     it.kind === 'audio' ? SVG.audioLg : SVG.videoLg;
                thumb.appendChild(iconWrap);

                if (it.kind === 'image') {
                    var tImg = document.createElement('img');
                    tImg.className = 'tile-img';
                    thumb.appendChild(tImg);
                }

                if (it.kind === 'video' || it.kind === 'image' || it.kind === 'audio') {
                    var extTag = document.createElement('div');
                    extTag.className = 'tile-ext' + (it.kind === 'image' ? ' ext-image' : (it.kind === 'audio' ? ' ext-audio' : ''));
                    extTag.textContent = getExt(it.name).toUpperCase();
                    thumb.appendChild(extTag);
                }

                if (it.kind === 'video') {
                    var robj = getResumeObj(it);
                    var rdur = (robj && robj.dur) || it.durationMs || 0;
                    if (robj && robj.pos > 0 && rdur > 0) {
                        var rbar = document.createElement('div');
                        rbar.className = 'tile-resume';
                        var rfill = document.createElement('div');
                        rfill.className = 'tile-resume-fill';
                        rfill.style.width = Math.min(100, Math.round((robj.pos / rdur) * 100)) + '%';
                        rbar.appendChild(rfill);
                        thumb.appendChild(rbar);
                    }
                    if (isFocused) {
                        activeCardRect = getGridCardRect(k, startIdx, g);
                    }
                }

                var foot = document.createElement('div');
                foot.className = 'tile-foot';
                foot.style.height = (g.cellH - g.thumbH - 6) + 'px';

                var tName = document.createElement('div');
                tName.className = 'tile-name';
                tName.textContent = it.name;

                var tSub = document.createElement('div');
                tSub.className = 'tile-sub';
                if (it.kind === 'video') {
                    var sp = [];
                    if (it.durationMs > 0) sp.push(formatTimeShort(it.durationMs));
                    var vsz = formatSize(it);
                    if (vsz) sp.push(vsz);
                    tSub.textContent = sp.join(' • ') || tr('video');
                } else if (it.kind === 'image') {
                    tSub.textContent = (it.width && it.height) ? (it.width + '×' + it.height) : (formatSize(it) || tr('photo'));
                } else if (it.kind === 'audio') {
                    tSub.textContent = (it.durationMs > 0 ? formatTimeShort(it.durationMs) + ' • ' : '') + (formatSize(it) || tr('music'));
                } else {
                    tSub.textContent = it.kind === 'dir' ? tr('folder') : (it.kind === 'up' ? tr('backShort') : 'USB');
                }

                foot.appendChild(tName);
                foot.appendChild(tSub);
                card.appendChild(thumb);
                card.appendChild(foot);
                el.fileList.appendChild(card);
            }
        }

        schedulePreviewForFocused(!!deferAvClose);
    }

    /* ── Pre-play Browser Settings Modal ──────────────────────────── */
    function getBrowserSettingsItems() {
        var logCount = loadDiagLogEntries().length;
        return [
            { id: 'about',    label: tr('about'),     val: 'OK' },
            { id: 'lang',     label: tr('bsLang'),     val: findLabel(LANGUAGES, lang) },
            { id: 'filter',   label: tr('bsFilter'),   val: findLabel(MEDIA_FILTERS, mediaFilter) },
            { id: 'view',     label: tr('bsView'),     val: findLabel(VIEW_MODES, viewMode) },
            { id: 'preview',  label: tr('bsPreview'),  val: findLabel(PREVIEW_MODES, previewMode) },
            { id: 'sort',     label: tr('bsSort'),     val: findLabel(SORT_MODES, sortMode) },
            { id: 'osdSize',  label: tr('bsOsdSize'),  val: findLabel(OSD_SIZES, osdSize) },
            { id: 'lineStep', label: tr('bsLineStep'), val: pickLabel(LINE_STEPS[lineStepIdx]) },
            { id: 'seekStep', label: tr('bsSeekStep'), val: pickLabel(SEEK_STEPS[seekStepIdx]) },
            { id: 'repeat',   label: tr('bsRepeat'),   val: findLabel(REPEAT_MODES, repeatMode) },
            { id: 'aspect',   label: tr('bsAspect'),   val: fullScreen ? tr('stretch') : tr('auto') },
            { id: 'diagLog',  label: tr('bsDiagLog'),  val: diagLogEnabled ? tr('onLabel') : tr('offLabel') },
            { id: 'viewLog',  label: tr('bsViewLog'),  val: tr('bsViewLogVal') + ' (' + logCount + ')' },
            { id: 'clearRes', label: tr('bsClearRes'), val: 'OK' }
        ];
    }

    function openBrowserSettings() {
        stopPreview();
        setClass(document.body, 'logview-open', false);
        browserZone = 'settings';
        bsFocus = 0;
        setClass(document.body, 'bs-open', true);
        renderBrowserSettings();
    }

    function closeBrowserSettings() {
        setClass(document.body, 'logview-open', false);
        browserZone = 'list';
        setClass(document.body, 'bs-open', false);
        renderBrowser();
    }

    function renderLogViewer(scrollToBottom) {
        if (!el.lvBody) return;
        var entries = loadDiagLogEntries();
        if (el.lvTitle) el.lvTitle.textContent = tr('lvTitle');
        if (el.lvFooter) el.lvFooter.textContent = tr('lvFooter');
        if (el.lvMeta) {
            var stText = probe.diagLogStorageOk === false
                ? tr('lvStorageErr')
                : (probe.diagLogStorageOk === true ? tr('lvStorageOk') : '');
            var meta = entries.length + ' ' + tr('lvEntries') +
                '  •  ' + (diagLogEnabled ? tr('onLabel') : tr('offLabel')) +
                (stText ? ('  •  ' + stText) : '');
            el.lvMeta.textContent = meta;
        }
        while (el.lvBody.firstChild) el.lvBody.removeChild(el.lvBody.firstChild);
        if (!entries.length) {
            var empty = document.createElement('div');
            empty.className = 'lv-empty';
            empty.textContent = tr(diagLogLoaded ? 'lvEmpty' : 'lvReadErr');
            el.lvBody.appendChild(empty);
            el.lvBody.scrollTop = 0;
            return;
        }
        for (var i = 0; i < entries.length; i++) {
            var line = entries[i];
            var div = document.createElement('div');
            var cls = 'lv-line';
            if (line.indexOf('_ERR]') >= 0) cls += ' lv-err';
            else if (line.indexOf('_WARN]') >= 0) cls += ' lv-warn';
            div.className = cls;
            div.textContent = line;
            el.lvBody.appendChild(div);
        }
        if (scrollToBottom) el.lvBody.scrollTop = el.lvBody.scrollHeight;
    }

    function openLogViewer() {
        if (diagLogDirty) flushDiagLog(false);
        browserZone = 'logview';
        setClass(document.body, 'logview-open', true);
        renderLogViewer(true);
    }

    function closeLogViewer() {
        setClass(document.body, 'logview-open', false);
        browserZone = 'settings';
        renderBrowserSettings();
    }

    function renderBrowserSettings() {
        var items = getBrowserSettingsItems();
        while (el.bsList.firstChild) el.bsList.removeChild(el.bsList.firstChild);
        for (var i = 0; i < items.length; i++) {
            var row = document.createElement('div');
            row.className = 'bs-row' + (bsFocus === i ? ' focused' : '');
            row.textContent = items[i].label;
            var val = document.createElement('span');
            val.className = 'bs-val';
            var isAction = (items[i].id === 'about' || items[i].id === 'clearRes' || items[i].id === 'viewLog');
            val.textContent = isAction ? items[i].val : ('‹ ' + items[i].val + ' ›');
            row.appendChild(val);
            el.bsList.appendChild(row);
        }
    }

    function changeBrowserSetting(dir, isEnter) {
        var items = getBrowserSettingsItems();
        var id = items[bsFocus] && items[bsFocus].id;
        var d = dir || 1;
        if (id === 'about') {
            if (!isEnter) return;
            browserZone = 'about';
            setClass(document.body, 'about-open', true);
            return;
        } else if (id === 'lang') {
            lang = cycleArrayId(LANGUAGES, lang, d);
            applyStaticLocale();
            if (navStack.length) rebuildCurrentFolderView(true);
            else {
                el.currentPath.textContent = tr('usbDrives') + ' (' + currentItems.length + ')';
                renderBrowser();
            }
            browserZone = 'settings';
        } else if (id === 'filter') {
            mediaFilter = cycleArrayId(MEDIA_FILTERS, mediaFilter, d);
            rebuildCurrentFolderView();
        } else if (id === 'view') {
            viewMode = cycleArrayId(VIEW_MODES, viewMode, d);
            topRow = 0;
        } else if (id === 'preview') {
            previewMode = cycleArrayId(PREVIEW_MODES, previewMode, d);
        } else if (id === 'sort') {
            sortMode = cycleArrayId(SORT_MODES, sortMode, d);
            rebuildCurrentFolderView();
        } else if (id === 'osdSize') {
            osdSize = cycleArrayId(OSD_SIZES, osdSize, d);
            applyOsdSizeClass();
        } else if (id === 'lineStep') {
            lineStepIdx = (lineStepIdx + d + LINE_STEPS.length) % LINE_STEPS.length;
        } else if (id === 'seekStep') {
            seekStepIdx = (seekStepIdx + d + SEEK_STEPS.length) % SEEK_STEPS.length;
        } else if (id === 'repeat') {
            repeatMode = cycleArrayId(REPEAT_MODES, repeatMode, d);
        } else if (id === 'aspect') {
            fullScreen = !fullScreen;
        } else if (id === 'diagLog') {
            setDiagLogEnabled(!diagLogEnabled);
            renderBrowserSettings();
            return;
        } else if (id === 'viewLog') {
            if (!isEnter) return;
            openLogViewer();
            return;
        } else if (id === 'clearRes') {
            if (!isEnter) return;
            showToast(tr(clearResumeMap() ? 'resumeCleared' : 'resumeClearErr'));
        }
        savePrefs();
        renderBrowserSettings();
    }

    /* ── Fullscreen Photo Viewer ──────────────────────────────────── */
    function openPhotoFromFolder(item) {
        stopPreview();
        var curDir = navStack.length ? navStack[navStack.length - 1] : null;
        photoList = (curDir && curDir.images) ? curDir.images.slice() : [item];
        photoIdx = 0;
        for (var i = 0; i < photoList.length; i++) {
            if (photoList[i].name === item.name) { photoIdx = i; break; }
        }
        if (curDir) { curDir.focusIdx = focusIdx; curDir.topRow = topRow; }

        mode = 'photo';
        photoRot = 0;
        setClass(document.body, 'photo-mode', true);
        setScreenSaver(false);
        showPhotoAt(photoIdx);
    }

    function applyPhotoTransform() {
        el.photoImg.style.webkitTransform = 'rotate(' + photoRot + 'deg)';
        el.photoImg.style.transform = 'rotate(' + photoRot + 'deg)';
        if (photoRot === 90 || photoRot === 270) {
            el.photoImg.style.maxWidth = '1080px';
            el.photoImg.style.maxHeight = '1920px';
        } else {
            el.photoImg.style.maxWidth = '1920px';
            el.photoImg.style.maxHeight = '1080px';
        }
    }

    function showPhotoOsd(keepOpen) {
        setClass(document.body, 'photo-osd-on', true);
        if (photoOsdTimer) { clearTimeout(photoOsdTimer); photoOsdTimer = null; }
        if (!keepOpen) {
            photoOsdTimer = setTimeout(function () {
                photoOsdTimer = null;
                setClass(document.body, 'photo-osd-on', false);
            }, PHOTO_OSD_MS);
        }
    }

    function updatePhotoMeta() {
        var item = photoList[photoIdx];
        if (!item) return;
        var parts = [(photoIdx + 1) + ' / ' + photoList.length];
        if (item.width && item.height) parts.push(item.width + '×' + item.height);
        var dt = formatDate(item.modified);
        if (dt) parts.push(dt);
        if (slideshowActive) parts.push(tr('slideshowOn'));
        el.photoMeta.textContent = parts.join('  |  ');
    }

    function scheduleNextSlideshowTick() {
        if (slideshowTimer) { clearTimeout(slideshowTimer); slideshowTimer = null; }
        if (!slideshowActive || mode !== 'photo' || photoList.length < 2) return;
        slideshowTimer = setTimeout(function () {
            slideshowTimer = null;
            if (slideshowActive && mode === 'photo') showPhotoAt(photoIdx + 1);
        }, SLIDESHOW_MS);
    }

    function showPhotoAt(idx) {
        if (!photoList.length) return;
        if (slideshowTimer) { clearTimeout(slideshowTimer); slideshowTimer = null; }
        photoIdx = (idx + photoList.length) % photoList.length;
        photoRot = 0;
        applyPhotoTransform();

        var myPhotoGen = ++photoGen;
        var item = photoList[photoIdx];
        el.photoLoading.style.display = 'block';
        el.photoName.textContent = item.name;
        updatePhotoMeta();

        var handled = false;
        function onPhotoLoaded() {
            if (handled || myPhotoGen !== photoGen || mode !== 'photo') return;
            handled = true;
            el.photoLoading.style.display = 'none';
            if (el.photoImg.naturalWidth) {
                item.width = el.photoImg.naturalWidth;
                item.height = el.photoImg.naturalHeight;
                updatePhotoMeta();
            }
            scheduleNextSlideshowTick();
        }

        el.photoImg.onload = onPhotoLoaded;
        el.photoImg.onerror = function () {
            if (handled || myPhotoGen !== photoGen || mode !== 'photo') return;
            handled = true;
            el.photoLoading.style.display = 'none';
            recordDiag('PHOTO_ERR', 'load fail ' + diagFormat(item), true);
            showToast(tr('photoLoadErr'));
            scheduleNextSlideshowTick();
        };
        el.photoImg.src = item.uri;
        if (el.photoImg.complete && el.photoImg.naturalWidth > 0) onPhotoLoaded();
        showPhotoOsd(false);
    }

    function toggleSlideshow() {
        if (slideshowActive) {
            slideshowActive = false;
            if (slideshowTimer) { clearTimeout(slideshowTimer); slideshowTimer = null; }
            showToast(tr('slideshowOff'), 1600);
        } else {
            if (photoList.length < 2) return;
            slideshowActive = true;
            if (el.photoLoading.style.display === 'none') scheduleNextSlideshowTick();
            showToast(tr('slideshowEvery5s'), 1800);
        }
        updatePhotoMeta();
        showPhotoOsd(false);
    }

    function closePhotoViewer() {
        photoGen++;
        slideshowActive = false;
        if (slideshowTimer) { clearTimeout(slideshowTimer); slideshowTimer = null; }
        if (photoOsdTimer) { clearTimeout(photoOsdTimer); photoOsdTimer = null; }
        el.photoLoading.style.display = 'none';
        el.photoImg.onload = null;
        el.photoImg.onerror = null;
        el.photoImg.removeAttribute('src');
        setClass(document.body, 'photo-osd-on', false);
        setClass(document.body, 'photo-mode', false);
        mode = 'browser';
        setScreenSaver(true);

        // Keep browser focus on the last viewed photo
        if (photoList[photoIdx]) {
            var lastName = photoList[photoIdx].name;
            for (var i = 0; i < currentItems.length; i++) {
                if (currentItems[i].name === lastName) { focusIdx = i; break; }
            }
        }
        renderBrowser();
    }

    function onPhotoKey(code) {
        if (code === KEY.BACK || code === KEY.STOP) { closePhotoViewer(); return; }
        if (code === KEY.LEFT) { showPhotoAt(photoIdx - 1); return; }
        if (code === KEY.RIGHT) { showPhotoAt(photoIdx + 1); return; }
        if (code === KEY.UP) { photoRot = (photoRot + 270) % 360; applyPhotoTransform(); showPhotoOsd(false); return; }
        if (code === KEY.DOWN) { photoRot = (photoRot + 90) % 360; applyPhotoTransform(); showPhotoOsd(false); return; }
        if (code === KEY.ENTER || code === KEY.PLAY || code === KEY.PAUSE || code === KEY.PLAYPAUSE) { toggleSlideshow(); return; }
        if (code === KEY.INFO) {
            if (document.body.className.indexOf('photo-osd-on') >= 0) setClass(document.body, 'photo-osd-on', false);
            else showPhotoOsd(true);
        }
    }

    /* ── Fullscreen AVPlay Engine (Video + Audio) ─────────────────── */
    function setScreenSaver(on) {
        attempt(function () {
            var s = webapis.appcommon.AppCommonScreenSaverState;
            webapis.appcommon.setScreenSaver(on ? s.SCREEN_SAVER_ON : s.SCREEN_SAVER_OFF);
        });
    }

    function applyDisplayMethod() {
        var p = av();
        if (!p) return;
        var method = fullScreen ? 'PLAYER_DISPLAY_MODE_FULL_SCREEN' : 'PLAYER_DISPLAY_MODE_LETTER_BOX';
        attempt(function () { p.setDisplayMethod(method); });
    }

    function buildPathCandidates(item) {
        var list = [];
        var uri = item.uri || '';
        if (uri) list.push(uri);
        if (uri.indexOf('file://') === 0) {
            var raw = uri.slice(7);
            try { raw = decodeURIComponent(raw); } catch (e) {}
            if (list.indexOf(raw) < 0) list.push(raw);
        }
        if (item.fullPath && list.indexOf(item.fullPath) < 0) list.push(item.fullPath);
        return list;
    }

    function openMediaFromFolder(item) {
        stopPreview();
        var curDir = navStack.length ? navStack[navStack.length - 1] : null;
        var listSource = item.kind === 'audio' ? (curDir && curDir.audios) : (curDir && curDir.videos);
        playlist = listSource ? listSource.slice() : [item];
        playlistIdx = 0;
        for (var i = 0; i < playlist.length; i++) {
            if (playlist[i].name === item.name) { playlistIdx = i; break; }
        }
        if (curDir) { curDir.focusIdx = focusIdx; curDir.topRow = topRow; }
        startMediaItem(playlist[playlistIdx]);
    }

    function clearSubtitleBox() {
        if (subtitleTimer) { clearTimeout(subtitleTimer); subtitleTimer = null; }
        if (el.subtitleBox) {
            el.subtitleBox.style.display = 'none';
            el.subtitleBox.textContent = '';
        }
    }

    function startMediaItem(item, opts) {
        var p = av();
        if (!p) {
            recordDiag('PLAY_ERR', 'webapis.avplay unavailable', true);
            showToast(tr('avplayUnavailable'));
            return;
        }
        var skipResume = !!(opts && opts.skipResume);
        var startToast = (opts && opts.startToast) || '';
        if (skipResume) {
            if (item && item.kind === 'video') saveResume(item, 0, 0);
        } else if (currentFile && currentFile.kind === 'video' && positionMs > 0) {
            saveResume(currentFile, positionMs, durationMs);
        }
        cancelPendingScrub();

        currentFile = item;
        currentSkipResume = skipResume;
        currentStartToast = startToast;
        currentPathTried = buildPathCandidates(item);
        currentPathAttempt = 0;
        durationMs = item.durationMs || 0;
        positionMs = 0;
        seekTargetMs = null;
        lastDiagHeartbeatAt = Date.now();
        audioTracks = [];
        audioIdx = -1;
        subTracks = [];
        subIdx = -1;
        osdArea = 'bar';
        barFocus = PLAY_BTN_IDX;
        lastOsdAutoHideTime = 0;
        suppressBufferingOsdUntil = 0;
        lastResumeSaveAt = Date.now();
        pendingSeekAction = null;
        pendingSeekKeepHidden = false;
        pendingQueuedSeek = null;
        clearSubtitleBox();
        setClass(document.body, 'settings-open', false);
        recordDiag('PLAY', 'start kind=' + item.kind + ' ' + diagFormat(item) + ' size=' + (item.size || 0) + ' large=' + (item.isLargeFile ? 1 : 0) + ' paths=' + currentPathTried.length, true);

        var isAudio = (item.kind === 'audio');
        setClass(document.body, 'audio-playing', isAudio);
        if (isAudio) {
            el.audioArt.innerHTML = SVG.audioXL;
            el.audioBigTitle.textContent = item.name;
            el.audioBigSub.textContent = (playlistIdx + 1) + ' / ' + playlist.length + '  •  ' + getExt(item.name).toUpperCase();
        }

        mode = 'player';
        setClass(document.body, 'playing', true);
        setScreenSaver(false);
        showOsd(true);
        tryOpenCurrentAttempt();
    }

    function tryOpenCurrentAttempt() {
        var p = av();
        if (!p || !currentFile) return;
        if (currentPathAttempt >= currentPathTried.length) {
            recordDiag('PLAY_ERR', 'open exhausted ' + diagFormat(currentFile) + ' paths=' + currentPathTried.length, true);
            closePlayer(tr('avplayOpenErr'));
            return;
        }

        var generation = ++playerGeneration;
        playerState = 'opening';
        renderOsd();

        if (avSeekInFlight) {
            pendingAvOpenGen = generation;
            pendingAvClose = false;
            pendingSeekAction = null;
            pendingQueuedSeek = null;
            return;
        }

        openCurrentAttemptNow(generation);
    }

    function openCurrentAttemptNow(generation) {
        var p = av();
        if (!p || !currentFile || generation !== playerGeneration || mode !== 'player') return;
        if (currentPathAttempt >= currentPathTried.length) {
            recordDiag('PLAY_ERR', 'open exhausted ' + diagFormat(currentFile) + ' paths=' + currentPathTried.length, true);
            closePlayer(tr('avplayOpenErr'));
            return;
        }

        var path = currentPathTried[currentPathAttempt];
        pendingAvOpenGen = 0;
        pendingAvClose = false;

        stopAndCloseAv(p);

        function nextPath() {
            if (generation !== playerGeneration) return;
            currentPathAttempt++;
            tryOpenCurrentAttempt();
        }

        try {
            p.open(path);
            if (currentFile.kind === 'video') {
                attempt(function () { p.setDisplayRect(0, 0, 1920, 1080); });
                applyDisplayMethod();
            }
            var listener = {};
            Object.keys(avListener).forEach(function (name) {
                listener[name] = function () {
                    if (generation === playerGeneration) avListener[name].apply(null, arguments);
                };
            });
            p.setListener(listener);
            p.prepareAsync(function () {
                if (generation !== playerGeneration) return;
                durationMs = attempt(function () { return p.getDuration(); }) || currentFile.durationMs || 0;
                var saved = (!currentSkipResume && currentFile.kind === 'video') ? getResumePos(currentFile) : 0;
                var startToast = currentStartToast;
                currentSkipResume = false;
                currentStartToast = '';

                function beginPlayback(resumed) {
                    if (generation !== playerGeneration) return;
                    try {
                        p.play();
                        attempt(function () { p.setSpeed(1); });
                    } catch (playErr) {
                        recordDiag('PLAY_ERR', 'play throw err=' + errText(playErr) + ' ' + playContextStr(), true);
                        closePlayer(tr('playStartErr') + playErr.message);
                        return;
                    }
                    playerState = 'playing';
                    lastDiagHeartbeatAt = Date.now();
                    readTracks();
                    if (resumed) {
                        positionMs = saved;
                        showToast(tr('resumingFrom') + formatTimeShort(saved));
                    } else if (startToast) {
                        showToast(startToast, 1600);
                    }
                    recordDiag('PLAY', 'playing attempt=' + currentPathAttempt + ' resumed=' + (resumed ? 1 : 0) + ' audio=' + audioTracks.length + ' subs=' + subTracks.length + ' ' + playContextStr(), false);
                    showOsd(currentFile.kind === 'audio');
                }

                if (saved > 5000 && saved < durationMs - 15000) seekBeforePlay(p, saved, currentFile, beginPlayback);
                else beginPlayback(false);
            }, function (prepErr) {
                if (generation !== playerGeneration) return;
                recordDiag('PLAY_ERR', 'prepare fail attempt=' + currentPathAttempt + ' err=' + errText(prepErr), true);
                nextPath();
            });
        } catch (openErr) {
            recordDiag('PLAY_ERR', 'open throw attempt=' + currentPathAttempt + ' err=' + errText(openErr), true);
            nextPath();
        }
    }

    function readTracks() {
        var p = av();
        audioTracks = [];
        subTracks = [];
        audioIdx = -1;
        subIdx = -1;
        if (!p) return;

        var total = attempt(function () { return p.getTotalTrackInfo(); }) || [];
        var current = attempt(function () { return p.getCurrentStreamInfo(); }) || [];
        var curAudio = -1;
        for (var c = 0; c < current.length; c++) if (current[c].type === 'AUDIO') curAudio = current[c].index;

        for (var i = 0; i < total.length; i++) {
            var t = total[i];
            var extra = {};
            try { extra = JSON.parse(t.extra_info || '{}'); } catch (e) {}
            var trackLang = extra.language || extra.track_lang || ('#' + t.index);
            if (t.type === 'AUDIO') {
                if (t.index === curAudio) audioIdx = audioTracks.length;
                audioTracks.push({ index: t.index, label: trackLang });
            } else if (t.type === 'TEXT' || t.type === 'SUBTITLE') {
                subTracks.push({ index: t.index, type: t.type, label: trackLang });
            }
        }
        if (audioIdx < 0 && audioTracks.length) audioIdx = 0;
        attempt(function () { p.setSilentSubtitle(true); });
    }

    var avListener = {
        onbufferingstart: function () {
            if (mode === 'player' && playerState !== 'opening' && playerState !== 'paused') {
                playerState = 'buffering';
                recordDiag('PLAY', 'buffering start ' + playContextStr(), false);
                if (isOsdVisible() || (!pendingSeekKeepHidden && Date.now() >= suppressBufferingOsdUntil)) showOsd(true);
            }
        },
        onbufferingprogress: function () {},
        onbufferingcomplete: function () {
            if (mode === 'player' && playerState === 'buffering') {
                playerState = 'playing';
                recordDiag('PLAY', 'buffering done ' + playContextStr(), false);
                if (isOsdVisible() || (!pendingSeekKeepHidden && Date.now() >= suppressBufferingOsdUntil)) showOsd(currentFile && currentFile.kind === 'audio');
            }
        },
        oncurrentplaytime: function (ms) {
            if (!avSeekInFlight) positionMs = Number(ms) || 0;
            if (durationMs <= 0) {
                var p = av();
                var d = p ? (attempt(function () { return p.getDuration(); }) || 0) : 0;
                if (d > 0) {
                    durationMs = d;
                    if (isOsdVisible()) renderSegments();
                }
            }
            var now = Date.now();
            if (!avSeekInFlight && currentFile && currentFile.kind === 'video') {
                if (now - lastResumeSaveAt >= RESUME_SAVE_INTERVAL_MS) {
                    lastResumeSaveAt = now;
                    saveResume(currentFile, positionMs, durationMs);
                }
            }
            if (diagLogEnabled && currentFile && (now - lastDiagHeartbeatAt >= DIAG_HEARTBEAT_MS)) {
                lastDiagHeartbeatAt = now;
                recordDiag('PLAY', 'tick ' + playContextStr(), false);
            }
            if (isOsdVisible() && !scrubbing && !avSeekInFlight) updateTimelineAndDeltas();
        },
        onsubtitlechange: function (duration, text) {
            if (subtitleTimer) { clearTimeout(subtitleTimer); subtitleTimer = null; }
            if (subIdx < 0 || !text) {
                clearSubtitleBox();
                return;
            }
            var clean = String(text)
                .replace(/\{\\[^}]*\}/g, '')
                .replace(/\\N|\\n/g, '\n')
                .replace(/<br\s*\/?>/gi, '\n')
                .replace(/<[^>]+>/g, '')
                .replace(/^\s+|\s+$/g, '');
            el.subtitleBox.textContent = clean;
            el.subtitleBox.style.display = clean ? 'block' : 'none';
            var durMs = Number(duration) || 0;
            if (clean && durMs > 0) {
                var gen = playerGeneration;
                subtitleTimer = setTimeout(function () {
                    subtitleTimer = null;
                    if (gen === playerGeneration) {
                        el.subtitleBox.style.display = 'none';
                        el.subtitleBox.textContent = '';
                    }
                }, Math.min(durMs, 15000));
            }
        },
        onstreamcompleted: function () {
            if (!currentFile) return;
            recordDiag('PLAY', 'completed ' + playContextStr(), true);
            positionMs = 0;
            if (currentFile.kind === 'video') saveResume(currentFile, 0, durationMs);
            if (repeatMode === 'one') {
                startMediaItem(currentFile);
            } else if (playlistIdx + 1 < playlist.length) {
                playlistIdx++;
                startMediaItem(playlist[playlistIdx]);
            } else if (repeatMode === 'all' && playlist.length) {
                playlistIdx = 0;
                startMediaItem(playlist[playlistIdx]);
            } else {
                closePlayer(tr('playbackEnded'));
            }
        },
        onerror: function (err) {
            recordDiag('PLAY_ERR', 'avplay onerror=' + errText(err) + ' attempt=' + currentPathAttempt + ' ' + playContextStr(), true);
            if (playerState === 'opening') {
                currentPathAttempt++;
                tryOpenCurrentAttempt();
            } else {
                closePlayer(tr('playbackErr') + err);
            }
        }
    };

    function closePlayer(toastMsg) {
        if (currentFile) {
            recordDiag('PLAY', 'close ' + playContextStr(), true);
        }
        playerGeneration++;
        seekTargetMs = null;
        cancelPendingScrub();
        var lastPlayedName = currentFile ? currentFile.name : '';
        if (currentFile && currentFile.kind === 'video' && positionMs > 0) {
            saveResume(currentFile, positionMs, durationMs);
        }
        requestAvClose();
        avPreviewActive = false;
        if (osdTimer) { clearTimeout(osdTimer); osdTimer = null; }
        clearSubtitleBox();
        lastOsdAutoHideTime = 0;
        suppressBufferingOsdUntil = 0;
        lastResumeSaveAt = 0;
        pendingSeekAction = null;
        pendingSeekKeepHidden = false;
        pendingQueuedSeek = null;
        currentSkipResume = false;
        currentStartToast = '';
        mode = 'browser';
        playerState = 'idle';
        currentFile = null;
        osdArea = 'bar';
        setClass(document.body, 'settings-open', false);
        setClass(document.body, 'osd-visible', false);
        setClass(document.body, 'playing', false);
        setClass(document.body, 'audio-playing', false);
        setScreenSaver(true);
        if (lastPlayedName) {
            for (var i = 0; i < currentItems.length; i++) {
                if (currentItems[i].name === lastPlayedName) { focusIdx = i; break; }
            }
        }
        if (navStack.length) {
            rebuildCurrentFolderView(true);
        } else {
            el.currentPath.textContent = tr('usbDrives') + ' (' + currentItems.length + ')';
            renderBrowser();
        }
        if (toastMsg) showToast(toastMsg, 2600);
    }

    function isEffectivePaused() {
        if (avSeekInFlight && pendingSeekAction) return pendingSeekAction === 'pause';
        return playerState === 'paused';
    }

    function applyAvPlayPause(p, action) {
        if (!p) return false;
        var st = attempt(function () { return p.getState(); });
        if (action === 'play') {
            if (st === 'PLAYING') {
                playerState = 'playing';
                return true;
            }
            try {
                p.play();
                playerState = 'playing';
                return true;
            } catch (e) {
                var afterPlay = attempt(function () { return p.getState(); });
                if (afterPlay === 'PAUSED') playerState = 'paused';
                else if (afterPlay === 'PLAYING') playerState = 'playing';
                recordDiag('PLAY_ERR', 'play() throw err=' + errText(e) + ' after=' + afterPlay + ' ' + playContextStr(), true);
                return false;
            }
        }
        if (action === 'pause') {
            if (st === 'PAUSED') {
                playerState = 'paused';
                return true;
            }
            try {
                p.pause();
                playerState = 'paused';
                return true;
            } catch (e2) {
                var afterPause = attempt(function () { return p.getState(); });
                if (afterPause === 'PLAYING') playerState = 'playing';
                else if (afterPause === 'PAUSED') playerState = 'paused';
                recordDiag('PLAY_ERR', 'pause() throw err=' + errText(e2) + ' after=' + afterPause + ' ' + playContextStr(), true);
                return false;
            }
        }
        return false;
    }

    function togglePlayPause() {
        var p = av();
        if (!p || playerState === 'opening') return;
        var wantPlay = isEffectivePaused();
        if (scrubbing) {
            var target = scrubTargetMs;
            cancelPendingScrub();
            seekToMs(target, wantPlay ? 'play' : 'pause');
            return;
        }
        if (avSeekInFlight) {
            pendingSeekAction = wantPlay ? 'play' : 'pause';
            if (pendingQueuedSeek) pendingQueuedSeek.autoPlay = pendingSeekAction;
            pendingSeekKeepHidden = false;
            showOsd(true);
            return;
        }
        if (wantPlay) {
            if (applyAvPlayPause(p, 'play')) {
                showOsd(currentFile && currentFile.kind === 'audio');
            } else {
                showOsd(playerState === 'paused' || (currentFile && currentFile.kind === 'audio'));
            }
        } else {
            if (applyAvPlayPause(p, 'pause')) {
                showOsd(true);
            } else {
                showOsd(playerState === 'paused' || (currentFile && currentFile.kind === 'audio'));
            }
        }
    }

    function timelinePositionMs() {
        return seekTargetMs === null ? positionMs : seekTargetMs;
    }

    function seekToMs(targetMs, autoPlay, keepHidden) {
        var p = av();
        if (!p || playerState === 'opening') return;
        var t = targetMs;
        if (t < 0) t = 0;
        if (durationMs > 0 && t > durationMs - 2000) t = Math.max(0, durationMs - 2000);
        if (t === 0 && (durationMs === 0 || durationMs > 2000)) t = 1000;
        var wantPlay = (autoPlay === true || autoPlay === 'play');
        var wantPause = (autoPlay === 'pause');
        var stayHidden = !!keepHidden;
        if (stayHidden) suppressBufferingOsdUntil = Date.now() + 2500;
        seekTargetMs = t;

        if (avSeekInFlight) {
            pendingQueuedSeek = { targetMs: t, autoPlay: autoPlay, keepHidden: stayHidden };
            if (wantPlay) pendingSeekAction = 'play';
            else if (wantPause) pendingSeekAction = 'pause';
            pendingSeekKeepHidden = stayHidden;
            if (!stayHidden) showOsd(true);
            else if (isOsdVisible()) updateTimelineAndDeltas();
            return;
        }

        var prevPos = positionMs;
        var seekFile = currentFile;
        var seekDuration = durationMs;
        clearSubtitleBox();
        var gen = playerGeneration;
        var seq = ++playerSeekSeq;
        avSeekInFlight = true;
        pendingSeekAction = wantPlay ? 'play' : (wantPause ? 'pause' : null);
        pendingSeekKeepHidden = stayHidden;
        pendingQueuedSeek = null;

        var settled = false;
        var seekTimer = null;
        var finishSeek = function (ok, failReason) {
            if (settled) return;
            settled = true;
            if (seekTimer) { clearTimeout(seekTimer); seekTimer = null; }
            if (seq === playerSeekSeq) avSeekInFlight = false;
            var active = gen === playerGeneration && seq === playerSeekSeq && mode === 'player';
            if (active) seekTargetMs = null;
            if (active && ok) {
                positionMs = t;
            } else if (active) {
                var realPos = attempt(function () { return Number(p.getCurrentTime()); });
                positionMs = (typeof realPos === 'number' && !isNaN(realPos) && realPos >= 0) ? realPos : prevPos;
            }
            if (!ok && diagLogEnabled && seq > lastClearedSeekSeq) {
                var context = active ? 'real=' + formatTimeHMS(positionMs) + ' ' + playContextStr() :
                    'superseded duration=' + formatTimeHMS(seekDuration) + ' ' + diagFormat(seekFile);
                recordDiag('SEEK_ERR', failReason + ' target=' + formatTimeHMS(t) + ' prev=' + formatTimeHMS(prevPos) + ' ' + context, true);
            }
            if (flushDeferredAvLifecycle()) return;
            if (!active) return;
            if (pendingQueuedSeek) {
                var next = pendingQueuedSeek;
                var nextAction = pendingSeekAction || next.autoPlay;
                var nextKeepHidden = pendingSeekKeepHidden;
                pendingQueuedSeek = null;
                pendingSeekAction = null;
                pendingSeekKeepHidden = false;
                seekToMs(next.targetMs, nextAction, nextKeepHidden);
                return;
            }
            var action = pendingSeekAction;
            var keepOsdHidden = pendingSeekKeepHidden;
            pendingSeekAction = null;
            pendingSeekKeepHidden = false;
            if (action === 'play' || action === 'pause') {
                applyAvPlayPause(p, action);
            }
            if (!keepOsdHidden || isOsdVisible()) {
                showOsd(playerState === 'paused' || (currentFile && currentFile.kind === 'audio'));
            }
        };
        recordDiag('SEEK', 'to=' + formatTimeHMS(t) + ' from=' + formatTimeHMS(prevPos), false);
        seekTimer = setTimeout(function () {
            seekTimer = null;
            finishSeek(false, 'timeout(' + SEEK_TIMEOUT_MS + 'ms)');
        }, SEEK_TIMEOUT_MS);
        try {
            p.seekTo(t, function () { finishSeek(true); }, function (err) { finishSeek(false, 'cb_err=' + errText(err)); });
        } catch (e) {
            finishSeek(false, 'throw=' + errText(e));
        }
        if (avSeekInFlight && !pendingSeekKeepHidden) {
            showOsd(true);
        }
    }

    function seekBy(deltaMs) {
        // Only a new button press supersedes a scrub, not an older queued seek.
        cancelPendingScrub();
        seekToMs(timelinePositionMs() + deltaMs, true);
    }

    /* ── Timeline Scrubbing ───────────────────────────────────────── */
    function cancelPendingScrub() {
        if (scrubTimer) { clearTimeout(scrubTimer); scrubTimer = null; }
        scrubbing = false;
        scrubStreak = 0;
        lastScrubDir = 0;
        setClass(el.timelineRow, 'scrubbing', false);
    }

    function commitScrubNow(autoPlay, keepHidden) {
        if (!scrubbing) return;
        var target = scrubTargetMs;
        cancelPendingScrub();
        seekToMs(target, autoPlay !== false ? 'play' : false, !!keepHidden);
    }

    function nudgeTimelineScrub(dir) {
        if (playerState === 'opening' || durationMs <= 0) return;
        var now = Date.now();
        if (now - lastScrubKeyTime < 420 && dir === lastScrubDir) scrubStreak++;
        else scrubStreak = 0;
        lastScrubKeyTime = now;
        lastScrubDir = dir;

        var base = LINE_STEPS[lineStepIdx].ms;
        var mult = scrubStreak >= 12 ? 6 : (scrubStreak >= 5 ? 3 : 1);
        if (!scrubbing) { scrubbing = true; scrubTargetMs = timelinePositionMs(); }
        scrubTargetMs += dir * base * mult;
        if (scrubTargetMs < 0) scrubTargetMs = 0;
        if (scrubTargetMs > durationMs - 2000) scrubTargetMs = Math.max(0, durationMs - 2000);

        setClass(el.timelineRow, 'scrubbing', true);
        showOsd(true);
        updateTimelineAndDeltas();

        if (scrubTimer) clearTimeout(scrubTimer);
        scrubTimer = setTimeout(function () { commitScrubNow(true); }, SCRUB_COMMIT_MS);
    }

    /* ── Player Playlist & Settings ───────────────────────────────── */
    function restartCurrentMedia(toastText) {
        if (!currentFile) return;
        startMediaItem(currentFile, { skipResume: true, startToast: toastText || tr('restartToast') });
    }

    function playPrevMedia() {
        if (playlist.length > 1 && playlistIdx > 0) {
            playlistIdx--;
            startMediaItem(playlist[playlistIdx]);
        } else if (currentFile) {
            restartCurrentMedia(tr('restartFileToast'));
        }
    }

    function playNextMedia() {
        if (playlist.length > 1 && playlistIdx + 1 < playlist.length) {
            playlistIdx++;
            startMediaItem(playlist[playlistIdx]);
        } else if (repeatMode === 'all' && playlist.length) {
            playlistIdx = 0;
            startMediaItem(playlist[playlistIdx]);
        } else {
            showToast(tr('lastFileToast'));
        }
    }

    function cycleRepeat() {
        repeatMode = cycleArrayId(REPEAT_MODES, repeatMode, 1);
        savePrefs();
        showToast(tr('repeatPrefix') + findLabel(REPEAT_MODES, repeatMode), 1800);
        renderOsd();
    }

    function cycleAudio(dir) {
        var p = av();
        if (!p || playerState === 'opening' || avSeekInFlight) return;
        if (audioTracks.length < 2) { showToast(tr('audioTracksCount') + audioTracks.length); return; }
        var nextIdx = (audioIdx + (dir || 1) + audioTracks.length) % audioTracks.length;
        var track = audioTracks[nextIdx];
        var wasPaused = (playerState === 'paused');
        try {
            if (wasPaused) attempt(function () { p.play(); });
            p.setSelectTrack('AUDIO', track.index);
            audioIdx = nextIdx;
            recordDiag('AUDIO', 'track=' + (audioIdx + 1) + '/' + audioTracks.length + ' ' + playContextStr(), false);
            showToast(tr('audioPrefix') + (audioIdx + 1) + '/' + audioTracks.length + ' (' + track.label + ')');
        } catch (e) {
            recordDiag('AUDIO_ERR', 'setSelectTrack idx=' + track.index + ' err=' + errText(e) + ' ' + playContextStr(), true);
            showToast(tr('audioErr') + e.message);
        } finally {
            if (wasPaused) applyAvPlayPause(p, 'pause');
        }
        renderOsd();
    }

    function cycleSubtitles(dir) {
        var p = av();
        if (!p || playerState === 'opening' || avSeekInFlight) return;
        if (!subTracks.length) { showToast(tr('noSubtitles')); return; }
        var total = subTracks.length + 1;
        var nextIdx = ((subIdx + 1 + (dir || 1) + total) % total) - 1;
        if (nextIdx < 0) {
            clearSubtitleBox();
            attempt(function () { p.setSilentSubtitle(true); });
            subIdx = -1;
            showToast(tr('subsOff'));
        } else {
            var track = subTracks[nextIdx];
            try {
                p.setSelectTrack(track.type, track.index);
                attempt(function () { p.setSilentSubtitle(false); });
                subIdx = nextIdx;
                clearSubtitleBox();
                recordDiag('SUB', 'track=' + (subIdx + 1) + '/' + subTracks.length + ' ' + playContextStr(), false);
                showToast(tr('subsPrefix') + (subIdx + 1) + '/' + subTracks.length + ' (' + track.label + ')');
            } catch (e) {
                recordDiag('SUB_ERR', 'setSelectTrack idx=' + track.index + ' err=' + errText(e) + ' ' + playContextStr(), true);
                showToast(tr('subsErr') + e.message);
            }
        }
        renderSettingsPopup();
    }

    function toggleAspect() { fullScreen = !fullScreen; savePrefs(); applyDisplayMethod(); showToast(fullScreen ? tr('aspectStretch') : tr('aspectAuto')); renderSettingsPopup(); }
    function cycleOsdSize(dir) { osdSize = cycleArrayId(OSD_SIZES, osdSize, dir || 1); savePrefs(); applyOsdSizeClass(); renderSettingsPopup(); }
    function cycleLineStep(dir) { lineStepIdx = (lineStepIdx + (dir || 1) + LINE_STEPS.length) % LINE_STEPS.length; savePrefs(); renderSettingsPopup(); }
    function cycleSeekStep(dir) { seekStepIdx = (seekStepIdx + (dir || 1) + SEEK_STEPS.length) % SEEK_STEPS.length; savePrefs(); renderSettingsPopup(); }
    function cycleLanguage(dir) { lang = cycleArrayId(LANGUAGES, lang, dir || 1); savePrefs(); applyStaticLocale(); renderOsd(); }
    function toggleDiagLog() { setDiagLogEnabled(!diagLogEnabled); renderSettingsPopup(); }

    /* ── Equal-interval 5 Seek Segments ───────────────────────────── */
    function getSegmentTimestamps() {
        var out = [];
        if (durationMs <= 0) return out;
        for (var i = 1; i <= SEG_COUNT; i++) out.push(Math.round((durationMs * i) / (SEG_COUNT + 1)));
        return out;
    }

    function nearestSegmentIndex() {
        var segs = getSegmentTimestamps();
        if (!segs.length) return 0;
        var cur = scrubbing ? scrubTargetMs : timelinePositionMs();
        var best = 0, bestDiff = Math.abs(segs[0] - cur);
        for (var i = 1; i < segs.length; i++) {
            var d = Math.abs(segs[i] - cur);
            if (d < bestDiff) { bestDiff = d; best = i; }
        }
        return best;
    }

    /* ── Bottom OSD Rendering ─────────────────────────────────────── */
    function formatFileSubmeta() {
        var parts = [];
        var dt = currentFile ? formatDate(currentFile.modified) : '';
        if (dt) parts.push(dt);
        if (playlist.length > 0 && playlistIdx >= 0) parts.push((playlistIdx + 1) + '/' + playlist.length);
        var sz = formatSize(currentFile);
        if (sz) parts.push(sz);
        return parts.join('  |  ');
    }

    function updateTimelineAndDeltas() {
        var shownMs = scrubbing ? scrubTargetMs : timelinePositionMs();
        el.timeCurrent.textContent = formatTimeHMS(shownMs);
        el.timeTotal.textContent = formatTimeHMS(durationMs);
        var pct = durationMs > 0 ? Math.min(100, Math.max(0, (shownMs / durationMs) * 100)) : 0;
        el.progressFill.style.width = pct.toFixed(2) + '%';
        el.progressKnob.style.left = pct.toFixed(2) + '%';

        if (scrubbing) {
            var clampedPct = Math.min(94, Math.max(6, pct));
            el.scrubBubble.style.left = clampedPct.toFixed(2) + '%';
            el.scrubBubble.textContent = formatTimeHMS(scrubTargetMs) + ' (' + formatDelta(scrubTargetMs - timelinePositionMs()) + ')';
        }

        var segs = getSegmentTimestamps();
        var tiles = el.segmentsRow.children;
        for (var i = 0; i < tiles.length && i < segs.length; i++) {
            setClass(tiles[i], 'passed', shownMs >= segs[i]);
            var deltaNode = tiles[i].querySelector('.seg-delta');
            if (deltaNode) deltaNode.textContent = formatDelta(segs[i] - shownMs);
        }
    }

    function renderTicks() {
        while (el.progressTicks.firstChild) el.progressTicks.removeChild(el.progressTicks.firstChild);
        for (var i = 1; i <= SEG_COUNT; i++) {
            var mark = document.createElement('div');
            mark.className = 'tick-mark';
            mark.style.left = ((i / (SEG_COUNT + 1)) * 100).toFixed(2) + '%';
            el.progressTicks.appendChild(mark);
        }
    }

    function renderSegments() {
        while (el.segmentsRow.firstChild) el.segmentsRow.removeChild(el.segmentsRow.firstChild);
        var segs = getSegmentTimestamps();
        if (!segs.length) return;
        var shownMs = scrubbing ? scrubTargetMs : timelinePositionMs();
        for (var i = 0; i < segs.length; i++) {
            var tile = document.createElement('div');
            var cls = 'seg-tile';
            if (shownMs >= segs[i]) cls += ' passed';
            if (osdArea === 'segments' && segFocus === i) cls += ' focused';
            tile.className = cls;

            var tSpan = document.createElement('span');
            tSpan.className = 'seg-time';
            tSpan.textContent = formatTimeHMS(segs[i]);

            var dSpan = document.createElement('span');
            dSpan.className = 'seg-delta';
            dSpan.textContent = formatDelta(segs[i] - shownMs);

            var acc = document.createElement('div');
            acc.className = 'seg-accent';

            tile.appendChild(tSpan);
            tile.appendChild(dSpan);
            tile.appendChild(acc);
            el.segmentsRow.appendChild(tile);
        }
    }

    function getBarButtonLabel(id) {
        var isAudio = currentFile && currentFile.kind === 'audio';
        if (id === 'restart') return tr('btnRestart');
        if (id === 'prev') return isAudio ? tr('btnPrevAudio') : tr('btnPrevVideo');
        if (id === 'rew') return tr('btnRew') + pickLabel(SEEK_STEPS[seekStepIdx]);
        if (id === 'play') return isEffectivePaused() ? tr('btnPlay') : tr('btnPause');
        if (id === 'ff') return tr('btnFf') + pickLabel(SEEK_STEPS[seekStepIdx]);
        if (id === 'next') return isAudio ? tr('btnNextAudio') : tr('btnNextVideo');
        if (id === 'repeat') return tr('repeatPrefix') + findLabel(REPEAT_MODES, repeatMode);
        if (id === 'gear') return tr('settings');
        return '';
    }

    function renderBarButtons() {
        while (el.centerBtns.firstChild) el.centerBtns.removeChild(el.centerBtns.firstChild);
        while (el.auxBtns.firstChild) el.auxBtns.removeChild(el.auxBtns.firstChild);
        while (el.rightBtns.firstChild) el.rightBtns.removeChild(el.rightBtns.firstChild);

        for (var i = 0; i < BAR_BUTTONS.length; i++) {
            var b = BAR_BUTTONS[i];
            var isFocused = (osdArea === 'bar' && barFocus === i);
            var btn = document.createElement('div');
            btn.className = 'icon-btn' + (isFocused ? ' focused' : '');

            if (b.id === 'prev') btn.innerHTML = SVG.prev;
            else if (b.id === 'rew') btn.innerHTML = SVG.rew;
            else if (b.id === 'play') btn.innerHTML = isEffectivePaused() ? SVG.play : SVG.pause;
            else if (b.id === 'ff') btn.innerHTML = SVG.ff;
            else if (b.id === 'next') btn.innerHTML = SVG.next;
            else if (b.id === 'restart') {
                btn.innerHTML = SVG.restart;
                var rbadge = document.createElement('span');
                rbadge.className = 'btn-badge';
                rbadge.textContent = '0:00';
                btn.appendChild(rbadge);
            } else if (b.id === 'repeat') {
                btn.innerHTML = SVG.repeat;
                if (repeatMode !== 'off') {
                    var badge = document.createElement('span');
                    badge.className = 'btn-badge';
                    badge.textContent = repeatMode === 'one' ? '1' : 'ALL';
                    btn.appendChild(badge);
                }
            } else if (b.id === 'gear') btn.innerHTML = SVG.gear;

            if (isFocused) {
                var tipText = getBarButtonLabel(b.id);
                if (tipText) {
                    var tip = document.createElement('div');
                    tip.className = 'btn-tip';
                    var pill = document.createElement('span');
                    pill.className = 'btn-tip-pill';
                    pill.textContent = tipText;
                    tip.appendChild(pill);
                    btn.appendChild(tip);
                }
            }

            if (b.group === 'center') el.centerBtns.appendChild(btn);
            else if (b.group === 'aux') el.auxBtns.appendChild(btn);
            else el.rightBtns.appendChild(btn);
        }
    }

    function getPlayerSettingsItems() {
        var audVal = audioTracks.length
            ? ((audioIdx + 1) + '/' + audioTracks.length + ' (' + audioTracks[audioIdx].label + ')') : tr('none');
        var subVal = !subTracks.length ? tr('none') :
            (subIdx < 0 ? tr('offLower') : ((subIdx + 1) + '/' + subTracks.length + ' (' + subTracks[subIdx].label + ')'));
        return [
            { id: 'audio',    label: tr('psAudio'),    val: audVal },
            { id: 'subs',     label: tr('psSubs'),     val: subVal },
            { id: 'aspect',   label: tr('psAspect'),   val: fullScreen ? tr('stretch') : tr('auto') },
            { id: 'osdSize',  label: tr('psOsdSize'),  val: findLabel(OSD_SIZES, osdSize) },
            { id: 'lineStep', label: tr('psLineStep'), val: pickLabel(LINE_STEPS[lineStepIdx]) },
            { id: 'step',     label: tr('psSeekStep'), val: pickLabel(SEEK_STEPS[seekStepIdx]) },
            { id: 'lang',     label: tr('psLang'),     val: findLabel(LANGUAGES, lang) },
            { id: 'diagLog',  label: tr('psDiagLog'),  val: diagLogEnabled ? tr('onLabel') : tr('offLabel') },
            { id: 'exit',     label: tr('psExit'),     val: 'OK' }
        ];
    }

    function renderSettingsPopup() {
        var open = (osdArea === 'settings');
        setClass(document.body, 'settings-open', open);
        if (!open) return;

        var items = getPlayerSettingsItems();
        while (el.settingsList.firstChild) el.settingsList.removeChild(el.settingsList.firstChild);
        for (var i = 0; i < items.length; i++) {
            var row = document.createElement('div');
            row.className = 'set-row' + (setFocus === i ? ' focused' : '');
            row.textContent = items[i].label;
            var val = document.createElement('span');
            val.className = 'set-val';
            val.textContent = items[i].val;
            row.appendChild(val);
            el.settingsList.appendChild(row);
        }
    }

    function renderOsd() {
        el.stateIcon.innerHTML = isEffectivePaused() ? SVG.miniPause : SVG.miniPlay;
        el.videoTitle.textContent = currentFile ? currentFile.name : '';
        el.videoSubmeta.textContent = playerState === 'opening' ? tr('openingFile') :
                                      playerState === 'buffering' ? tr('buffering') :
                                      formatFileSubmeta();
        setClass(el.timelineRow, 'focused', osdArea === 'timeline');
        renderSegments();
        renderBarButtons();
        renderSettingsPopup();
        updateTimelineAndDeltas();
    }

    function hideOsd(fromAutoTimer) {
        if (osdTimer) { clearTimeout(osdTimer); osdTimer = null; }
        if (!fromAutoTimer && avSeekInFlight) {
            pendingSeekKeepHidden = true;
            suppressBufferingOsdUntil = Date.now() + 2500;
        }
        if (isOsdVisible()) {
            setClass(document.body, 'osd-visible', false);
            if (fromAutoTimer) lastOsdAutoHideTime = Date.now();
        }
        if (osdArea !== 'settings') {
            osdArea = 'bar';
            barFocus = PLAY_BTN_IDX;
        }
    }

    function showOsd(keepOpen) {
        lastOsdAutoHideTime = 0;
        suppressBufferingOsdUntil = 0;
        pendingSeekKeepHidden = false;
        setClass(document.body, 'osd-visible', true);
        renderOsd();
        if (osdTimer) { clearTimeout(osdTimer); osdTimer = null; }
        var isAudio = currentFile && currentFile.kind === 'audio';
        if (!keepOpen && !isAudio && !scrubbing && !avSeekInFlight && playerState === 'playing' && osdArea !== 'settings') {
            osdTimer = setTimeout(function () {
                osdTimer = null;
                if (mode === 'player' && !scrubbing && !avSeekInFlight && playerState === 'playing' && osdArea !== 'settings') {
                    hideOsd(true);
                }
            }, OSD_HIDE_MS);
        }
    }

    function isOsdVisible() { return document.body.className.indexOf('osd-visible') >= 0; }

    /* ── Remote Input: Browser ────────────────────────────────────── */
    function onBrowserKey(code) {
        if (scanningStorages && code !== KEY.BACK) return;
        if (pendingDirectory) {
            if (code === KEY.BACK) {
                el.currentPath.textContent = pendingDirectory.previousPath;
                cancelPendingDirectory();
                renderBrowser();
            } else if (code === KEY.RED) {
                scanStorages();
            }
            return;
        }
        if (browserZone === 'about') {
            if (code === KEY.BACK || code === KEY.ENTER || code === KEY.INFO || code === KEY.TOOLS) {
                setClass(document.body, 'about-open', false);
                browserZone = 'settings';
            }
            return;
        }
        if (browserZone === 'logview') {
            if (code === KEY.BACK || code === KEY.ENTER || code === KEY.INFO || code === KEY.TOOLS) { closeLogViewer(); return; }
            if (code === KEY.UP && el.lvBody) { el.lvBody.scrollTop = Math.max(0, el.lvBody.scrollTop - 240); return; }
            if (code === KEY.DOWN && el.lvBody) { el.lvBody.scrollTop += 240; return; }
            if (code === KEY.LEFT && el.lvBody) { el.lvBody.scrollTop = 0; return; }
            if (code === KEY.RIGHT && el.lvBody) { el.lvBody.scrollTop = el.lvBody.scrollHeight; return; }
            if (code === KEY.RED) {
                var cleared = clearDiagLog();
                renderLogViewer(false);
                showToast(tr(cleared ? 'lvCleared' : 'lvClearErr'), 1800);
            }
            return;
        }
        if (browserZone === 'settings') {
            var sc = getBrowserSettingsItems().length;
            if (code === KEY.BACK || code === KEY.GREEN || code === KEY.INFO || code === KEY.TOOLS) { closeBrowserSettings(); return; }
            if (code === KEY.UP) { bsFocus = (bsFocus > 0) ? bsFocus - 1 : sc - 1; renderBrowserSettings(); return; }
            if (code === KEY.DOWN) { bsFocus = (bsFocus + 1) % sc; renderBrowserSettings(); return; }
            if (code === KEY.LEFT) { changeBrowserSetting(-1, false); return; }
            if (code === KEY.RIGHT) { changeBrowserSetting(1, false); return; }
            if (code === KEY.ENTER) { changeBrowserSetting(1, true); return; }
            return;
        }

        if (code === KEY.RED) { scanStorages(); showToast(tr('rescanningUsb')); return; }
        if (code === KEY.GREEN || code === KEY.INFO || code === KEY.TOOLS) { openBrowserSettings(); return; }
        if (code === KEY.YELLOW) {
            viewMode = cycleArrayId(VIEW_MODES, viewMode, 1);
            topRow = 0; savePrefs();
            showToast(tr('viewPrefix') + findLabel(VIEW_MODES, viewMode), 1600);
            renderBrowser();
            return;
        }
        if (code === KEY.BLUE) {
            mediaFilter = cycleArrayId(MEDIA_FILTERS, mediaFilter, 1);
            savePrefs();
            showToast(tr('filterPrefix') + findLabel(MEDIA_FILTERS, mediaFilter), 1600);
            if (navStack.length) rebuildCurrentFolderView();
            else renderHeaderActions();
            return;
        }

        if (browserZone === 'header') {
            if (code === KEY.DOWN || code === KEY.BACK) { browserZone = 'list'; renderBrowser(true); return; }
            if (code === KEY.LEFT) { headerFocus = (headerFocus > 0) ? headerFocus - 1 : HEADER_BUTTONS.length - 1; renderHeaderActions(); return; }
            if (code === KEY.RIGHT) { headerFocus = (headerFocus + 1) % HEADER_BUTTONS.length; renderHeaderActions(); return; }
            if (code === KEY.ENTER) {
                var hid = HEADER_BUTTONS[headerFocus].id;
                if (hid === 'filter') {
                    mediaFilter = cycleArrayId(MEDIA_FILTERS, mediaFilter, 1);
                    savePrefs();
                    rebuildCurrentFolderView();
                    browserZone = 'header';
                    renderHeaderActions();
                } else if (hid === 'view') {
                    viewMode = cycleArrayId(VIEW_MODES, viewMode, 1);
                    topRow = 0; savePrefs(); renderBrowser();
                } else if (hid === 'settings') {
                    openBrowserSettings();
                } else if (hid === 'refresh') {
                    scanStorages(); showToast(tr('rescanningUsb'));
                }
            }
            return;
        }

        var g = getViewGeometry();
        if (code === KEY.UP) {
            if (focusIdx < g.cols) { stopPreview(false, true); browserZone = 'header'; renderBrowser(true); }
            else { moveBrowserFocus(focusIdx - g.cols); }
            return;
        }
        if (code === KEY.DOWN) {
            if (focusIdx + g.cols < currentItems.length) { moveBrowserFocus(focusIdx + g.cols); }
            else if (g.cols > 1 && Math.floor(focusIdx / g.cols) < Math.floor((currentItems.length - 1) / g.cols)) {
                moveBrowserFocus(currentItems.length - 1);
            }
            return;
        }
        if (code === KEY.LEFT) {
            if (g.cols > 1 && focusIdx > 0) { moveBrowserFocus(focusIdx - 1); }
            return;
        }
        if (code === KEY.RIGHT) {
            if (g.cols > 1 && focusIdx < currentItems.length - 1 && (focusIdx % g.cols) < g.cols - 1) {
                moveBrowserFocus(focusIdx + 1);
            } else {
                stopPreview(false, true);
                browserZone = 'header';
                headerFocus = 2;
                renderBrowser(true);
            }
            return;
        }
        if (code === KEY.ENTER || code === KEY.PLAY || code === KEY.PLAYPAUSE) {
            var item = currentItems[focusIdx];
            if (!item) return;
            if (item.kind === 'up') goBackDirectory();
            else if (item.kind === 'drive') openDirectory(item.dir, 'USB (' + item.label + ')', item.uri);
            else if (item.kind === 'dir') {
                if (navStack.length) { navStack[navStack.length - 1].focusIdx = focusIdx; navStack[navStack.length - 1].topRow = topRow; }
                openDirectory(item.file, item.name, item.uri);
            }
            else if (item.kind === 'image') openPhotoFromFolder(item);
            else if (item.kind === 'video' || item.kind === 'audio') openMediaFromFolder(item);
            return;
        }
        if (code === KEY.BACK) {
            if (!goBackDirectory()) {
                recordDiag('APP', 'exit', true);
                if (diagLogDirty) flushDiagLog(false);
                stopPreview();
                attempt(function () { tizen.application.getCurrentApplication().exit(); });
            }
        }
    }

    /* ── Remote Input: Player ─────────────────────────────────────── */
    function activatePlayerSettingsRow(dir, isEnter) {
        var items = getPlayerSettingsItems();
        var id = items[setFocus] && items[setFocus].id;
        if (id === 'audio') cycleAudio(dir);
        else if (id === 'subs') cycleSubtitles(dir);
        else if (id === 'aspect') toggleAspect();
        else if (id === 'osdSize') cycleOsdSize(dir);
        else if (id === 'lineStep') cycleLineStep(dir);
        else if (id === 'step') cycleSeekStep(dir);
        else if (id === 'lang') cycleLanguage(dir);
        else if (id === 'diagLog') toggleDiagLog();
        else if (id === 'exit' && isEnter) closePlayer('');
    }

    function activateBarButton() {
        var b = BAR_BUTTONS[barFocus];
        if (!b) return;
        if (b.id === 'prev') playPrevMedia();
        else if (b.id === 'rew') seekBy(-SEEK_STEPS[seekStepIdx].ms);
        else if (b.id === 'play') togglePlayPause();
        else if (b.id === 'ff') seekBy(SEEK_STEPS[seekStepIdx].ms);
        else if (b.id === 'next') playNextMedia();
        else if (b.id === 'restart') { barFocus = PLAY_BTN_IDX; restartCurrentMedia(tr('restartToast')); }
        else if (b.id === 'repeat') cycleRepeat();
        else if (b.id === 'gear') { osdArea = 'settings'; setFocus = 0; showOsd(true); }
    }

    function onPlayerKey(code) {
        if (code === KEY.STOP) { closePlayer(''); return; }
        if (code === KEY.PLAYPAUSE) { togglePlayPause(); return; }
        if (code === KEY.PLAY) { if (isEffectivePaused()) togglePlayPause(); else showOsd(false); return; }
        if (code === KEY.PAUSE) { if (!isEffectivePaused()) togglePlayPause(); return; }
        if (code === KEY.REWIND) { seekBy(-SEEK_STEPS[seekStepIdx].ms); return; }
        if (code === KEY.FF) { seekBy(SEEK_STEPS[seekStepIdx].ms); return; }
        if (code === KEY.INFO) {
            if (osdArea === 'settings') { osdArea = 'bar'; showOsd(playerState === 'paused'); }
            else if (isOsdVisible()) { commitScrubNow(true, true); hideOsd(false); }
            else { osdArea = 'bar'; barFocus = PLAY_BTN_IDX; showOsd(playerState === 'paused'); }
            return;
        }

        if (osdArea === 'settings') {
            var count = getPlayerSettingsItems().length;
            if (code === KEY.BACK) { osdArea = 'bar'; showOsd(playerState === 'paused'); }
            else if (code === KEY.UP) { setFocus = (setFocus > 0) ? setFocus - 1 : count - 1; renderSettingsPopup(); }
            else if (code === KEY.DOWN) { setFocus = (setFocus + 1) % count; renderSettingsPopup(); }
            else if (code === KEY.LEFT) { activatePlayerSettingsRow(-1, false); }
            else if (code === KEY.RIGHT) { activatePlayerSettingsRow(1, false); }
            else if (code === KEY.ENTER) { activatePlayerSettingsRow(1, true); }
            return;
        }

        if (code === KEY.BACK) {
            if (scrubbing) {
                cancelPendingScrub();
                if (currentFile && currentFile.kind === 'audio') {
                    osdArea = 'bar';
                    barFocus = PLAY_BTN_IDX;
                    showOsd(true);
                } else {
                    hideOsd(false);
                }
                return;
            }
            if (isOsdVisible() && !(currentFile && currentFile.kind === 'audio')) {
                hideOsd(false);
                return;
            }
            if (lastOsdAutoHideTime && (Date.now() - lastOsdAutoHideTime) < OSD_BACK_GRACE_MS) {
                lastOsdAutoHideTime = 0;
                return;
            }
            closePlayer('');
            return;
        }

        if (!isOsdVisible()) {
            if (code === KEY.LEFT) { osdArea = 'timeline'; nudgeTimelineScrub(-1); return; }
            if (code === KEY.RIGHT) { osdArea = 'timeline'; nudgeTimelineScrub(1); return; }
            if (code === KEY.ENTER) { osdArea = 'bar'; barFocus = PLAY_BTN_IDX; showOsd(playerState === 'paused'); return; }
            if (code === KEY.UP) { osdArea = 'timeline'; showOsd(playerState === 'paused'); return; }
            if (code === KEY.DOWN) { osdArea = 'bar'; barFocus = PLAY_BTN_IDX; showOsd(playerState === 'paused'); }
            return;
        }

        if (code === KEY.UP) {
            commitScrubNow(true);
            if (osdArea === 'bar') osdArea = 'timeline';
            else if (osdArea === 'timeline' && getSegmentTimestamps().length) {
                osdArea = 'segments';
                segFocus = nearestSegmentIndex();
            }
            showOsd(playerState === 'paused');
            return;
        }
        if (code === KEY.DOWN) {
            commitScrubNow(true);
            if (osdArea === 'segments') osdArea = 'timeline';
            else if (osdArea === 'timeline') osdArea = 'bar';
            showOsd(playerState === 'paused');
            return;
        }
        if (code === KEY.LEFT) {
            if (osdArea === 'timeline') nudgeTimelineScrub(-1);
            else if (osdArea === 'segments') { segFocus = (segFocus > 0) ? segFocus - 1 : SEG_COUNT - 1; showOsd(playerState === 'paused'); }
            else { barFocus = (barFocus > 0) ? barFocus - 1 : BAR_BUTTONS.length - 1; showOsd(playerState === 'paused'); }
            return;
        }
        if (code === KEY.RIGHT) {
            if (osdArea === 'timeline') nudgeTimelineScrub(1);
            else if (osdArea === 'segments') { segFocus = (segFocus + 1) % SEG_COUNT; showOsd(playerState === 'paused'); }
            else { barFocus = (barFocus + 1) % BAR_BUTTONS.length; showOsd(playerState === 'paused'); }
            return;
        }
        if (code === KEY.ENTER) {
            if (osdArea === 'timeline') {
                if (scrubbing) {
                    commitScrubNow(true);
                } else {
                    if (isEffectivePaused()) togglePlayPause();
                    osdArea = 'bar';
                    barFocus = PLAY_BTN_IDX;
                    showOsd(playerState === 'paused');
                }
            } else if (osdArea === 'segments') {
                var segs = getSegmentTimestamps();
                osdArea = 'bar';
                barFocus = PLAY_BTN_IDX;
                if (segs[segFocus] !== undefined) seekToMs(segs[segFocus], true);
                else showOsd(playerState === 'paused');
            } else {
                activateBarButton();
            }
        }
    }

    function init() {
        el.bgTop              = $('bg-top');
        el.bgBottom           = $('bg-bottom');
        el.bgLeft             = $('bg-left');
        el.bgRight            = $('bg-right');
        el.appVersion         = $('app-version');
        el.currentPath        = $('current-path');
        el.headerActions      = $('header-actions');
        el.fileList           = $('file-list');
        el.emptyMsg           = $('empty-msg');
        el.previewPane        = $('preview-pane');
        el.previewWindow      = $('preview-window');
        el.previewPlaceholder = $('preview-placeholder');
        el.previewImg         = $('preview-img');
        el.previewBadge       = $('preview-badge');
        el.previewName        = $('preview-name');
        el.previewMeta        = $('preview-meta');
        el.previewResumeWrap  = $('preview-resume-wrap');
        el.previewResumeFill  = $('preview-resume-fill');
        el.previewResumeText  = $('preview-resume-text');
        el.previewHint        = $('preview-hint');
        el.statusBar          = $('status-bar');
        el.bsTitle            = $('bs-title');
        el.bsFooter           = $('bs-footer');
        el.bsList             = $('bs-list');
        el.bsVersion          = $('bs-version');
        el.lvTitle            = $('lv-title');
        el.lvMeta             = $('lv-meta');
        el.lvBody             = $('lv-body');
        el.lvFooter           = $('lv-footer');
        el.psTitleText        = $('ps-title-text');
        el.psVersion          = $('ps-version');
        el.photoImg           = $('photo-img');
        el.photoLoading       = $('photo-loading');
        el.photoName          = $('photo-name');
        el.photoMeta          = $('photo-meta');
        el.photoHint          = $('photo-hint');
        el.audioArt           = $('audio-art');
        el.audioBigTitle      = $('audio-big-title');
        el.audioBigSub        = $('audio-big-sub');
        el.subtitleBox        = $('subtitle-box');
        el.segmentsRow        = $('segments-row');
        el.settingsList       = $('settings-list');
        el.timelineRow        = $('timeline-row');
        el.stateIcon          = $('state-icon');
        el.timeCurrent        = $('time-current');
        el.progressTicks      = $('progress-ticks');
        el.progressFill       = $('progress-fill');
        el.progressKnob       = $('progress-knob');
        el.scrubBubble        = $('scrub-bubble');
        el.timeTotal          = $('time-total');
        el.videoTitle         = $('video-title');
        el.videoSubmeta       = $('video-submeta');
        el.centerBtns         = $('center-btns');
        el.auxBtns            = $('aux-btns');
        el.rightBtns          = $('right-btns');
        el.toast              = $('toast');

        el.appVersion.textContent = 'v' + APP_VERSION;
        $('about-version').textContent = 'v' + APP_VERSION;
        el.bsVersion.textContent = 'v' + APP_VERSION + ' • Tizen 2.4';
        el.psVersion.textContent = 'v' + APP_VERSION;
        if (el.statusBar) el.statusBar.textContent = tr('ready');

        applyStaticLocale();
        applyOsdSizeClass();
        renderTicks();

        for (var i = 0; i < REGISTER_KEYS.length; i++) {
            (function (k) { attempt(function () { tizen.tvinputdevice.registerKey(k); }); })(REGISTER_KEYS[i]);
        }

        document.addEventListener('keydown', function (e) {
            var code = e.keyCode || e.which;
            if (mode === 'player') onPlayerKey(code);
            else if (mode === 'photo') onPhotoKey(code);
            else onBrowserKey(code);
            if (code === KEY.LEFT || code === KEY.RIGHT || code === KEY.UP || code === KEY.DOWN || code === KEY.ENTER || code === KEY.BACK) {
                e.preventDefault();
            }
        }, false);

        loadDiagLogEntries();
        if (!diagLogEnabled && diagLogDirty) flushDiagLog(false);
        if (diagLogEnabled) {
            recordDiag('APP', 'start v' + APP_VERSION + ' fs=' + (probe.hasFilesystem ? 1 : 0) + ' content=' + (probe.hasContent ? 1 : 0) + ' avplay=' + (probe.hasAvplay ? 1 : 0), true);
        }

        window.onerror = function (message, source, lineno, colno, error) {
            var loc = 'line ' + (lineno || 0) + ':' + (colno || 0);
            var detail = error ? errText(error) : errText(message);
            recordDiag('JS_ERR', detail + ' @ ' + loc + ' mode=' + mode, true);
        };

        document.addEventListener('visibilitychange', function () {
            if (document.hidden) {
                recordDiag('APP', 'hidden mode=' + mode + (mode === 'player' ? (' ' + playContextStr()) : ''), true);
                if (mode === 'player') closePlayer('');
                else if (mode === 'photo') closePhotoViewer();
                else stopPreview();
                if (diagLogDirty) flushDiagLog(false);
            } else {
                recordDiag('APP', 'visible mode=' + mode, false);
                if (mode === 'browser') schedulePreviewForFocused();
            }
        }, false);

        window.addEventListener('pagehide', function () {
            if (diagLogDirty) flushDiagLog(false);
        }, false);
        window.addEventListener('beforeunload', function () {
            if (diagLogDirty) flushDiagLog(false);
        }, false);

        scanStorages();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, false);
    else init();
})();
