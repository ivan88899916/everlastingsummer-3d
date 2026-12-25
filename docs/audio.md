# Источники звуков

[Авторы и условия](../CREDITS.md) · [Файлы проекта](../summer/assets/sound/)

Мы проверили 41 файл из локальной копии [«Бесконечного лета»](https://store.steampowered.com/app/331470/Everlasting_Summer/). Для каждого исходника повторили обработку в FFmpeg, декодировали обе версии в PCM s16le и сравнили контрольные суммы SHA-256. Во всех случаях они совпали. В проверенных тегах файлов и аудиопотоков авторы и лицензии не указаны. Титры игры перечисляют несколько источников без привязки к записям.

**Для всех записей установлен исходный файл.** Авторство и право на отдельное распространение требуют подтверждения. MIT на записи не распространяется. Можно помочь [уточнить условия использования фоновых звуков](https://github.com/ivan88899916/everlastingsummer-3d/issues/18) или [записать собственные шаги по дереву](https://github.com/ivan88899916/everlastingsummer-3d/issues/19). Укажите автора, условия и способ обработки. Не прикладывайте исходные архивы игры.

Пути во втором столбце даны от `game/sound/`. Звук перекодирован в Opus 48 кбит/с, метаданные удалены. У эффектов указан верхний предел длительности. Для шагов взяты три фрагмента по 0,36 с с плавными краями, затем дорожка сведена в моно и выровнена по громкости.

| Файл в проекте | Исходник | Обработка |
|---|---|---|
| `boat_station_day.ogg` | `ambiences/boat_station_day.ogg` | Фон целиком |
| `boat_station_night.ogg` | `ambiences/boat_station_night.ogg` | Фон целиком |
| `camp_center_day.ogg` | `ambiences/camp_center_day.ogg` | Фон целиком |
| `camp_center_evening.ogg` | `ambiences/camp_center_evening.ogg` | Фон целиком |
| `camp_center_night.ogg` | `ambiences/camp_center_night.ogg` | Фон целиком |
| `camp_entrance_day.ogg` | `ambiences/camp_entrance_day.ogg` | Фон целиком |
| `camp_entrance_night.ogg` | `ambiences/camp_entrance_night.ogg` | Фон целиком |
| `catacombs.ogg` | `ambiences/catacombs.ogg` | Фон целиком |
| `catacombs_stones.ogg` | `ambiences/catacombs_stones.ogg` | Фон целиком |
| `clubs_inside_day.ogg` | `ambiences/clubs_inside_day.ogg` | Фон целиком |
| `cold_wind_loop.ogg` | `ambiences/cold_wind_loop.ogg` | Фон целиком |
| `dining_hall_empty.ogg` | `ambiences/dining_hall_empty.ogg` | Фон целиком |
| `ext_road_day.ogg` | `ambiences/ext_road_day.ogg` | Фон целиком |
| `ext_road_evening.ogg` | `ambiences/ext_road_evening.ogg` | Фон целиком |
| `ext_road_night.ogg` | `ambiences/ext_road_night.ogg` | Фон целиком |
| `forest_day.ogg` | `ambiences/forest_day.ogg` | Фон целиком |
| `forest_evening.ogg` | `ambiences/forest_evening.ogg` | Фон целиком |
| `forest_night.ogg` | `ambiences/forest_night.ogg` | Фон целиком |
| `int_cabin_day.ogg` | `ambiences/int_cabin_day.ogg` | Фон целиком |
| `int_cabin_evening.ogg` | `ambiences/int_cabin_evening.ogg` | Фон целиком |
| `int_cabin_night.ogg` | `ambiences/int_cabin_night.ogg` | Фон целиком |
| `lake_shore_day.ogg` | `ambiences/lake_shore_day.ogg` | Фон целиком |
| `lake_shore_evening.ogg` | `ambiences/lake_shore_evening.ogg` | Фон целиком |
| `lake_shore_night.ogg` | `ambiences/lake_shore_night.ogg` | Фон целиком |
| `library_day.ogg` | `ambiences/library_day.ogg` | Фон целиком |
| `medstation_inside_day.ogg` | `ambiences/medstation_inside_day.ogg` | Фон целиком |
| `medstation_inside_night.ogg` | `ambiences/medstation_inside_night.ogg` | Фон целиком |
| `music_club_day.ogg` | `ambiences/music_club_day.ogg` | Фон целиком |
| `music_club_night.ogg` | `ambiences/music_club_night.ogg` | Фон целиком |
| `old_camp_outside.ogg` | `ambiences/old_camp_outside.ogg` | Фон целиком |
| `menu_gate.ogg` | `sfx/menu_gate.ogg` | До 30 с |
| `open_metal_hatch.ogg` | `sfx/open_metal_hatch.ogg` | До 30 с |
| `ikarus_open_doors.ogg` | `sfx/ikarus_open_doors.ogg` | До 30 с |
| `rowboat_loop.ogg` | `sfx/rowboat_loop.ogg` | До 12 с |
| `water_sink_stream.ogg` | `sfx/water_sink_stream.ogg` | До 30 с |
| `open_door_1.ogg` | `sfx/open_door_1.ogg` | До 30 с |
| `open_door_mines.ogg` | `sfx/open_door_mines.ogg` | До 30 с |
| `step_wood.ogg` | `sfx/steps_clubs_nextroom.ogg` | 0,937 / 2,574 / 5,369 с |
| `step_grass.ogg` | `sfx/run_forest.ogg` | 2,331 / 4,225 / 7,076 с |
| `step_snow.ogg` | `sfx/intro_bus_stop_steps.ogg` | 19,953 / 20,788 / 21,706 с |
| `step_path.ogg` | `sfx/far_steps.ogg` | 1,316 / 5,482 / 6,782 с |
