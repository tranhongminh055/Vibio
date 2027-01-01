import React, { useEffect, useState, useRef } from 'react'; // import cac thu vien can thiet
import { useParams, useNavigate, useLocation } from 'react-router-dom'; // import hook cua react-router-dom
import { ArrowLeft, ThumbsUp, Plus, Share2, SkipForward } from 'lucide-react'; // import cac icon cua lucide-react
import Hls from 'hls.js';
import attackOnTitanData from '../data/attackOnTitanData'; // import du lieu attack on titan tu file attackontitan.js
import { SHAUN_SEASON_NAV, SHAUN_SEASONS_DATA } from '../data/shaunTheSheepData';
import { CURATED_MOVIES, resolvePosterUrl } from '../data/movieCatalog';
import { mediaProxyUrl } from '../utils/mediaApi';
import './WatchPage.css'; // import file css cua trang xem phim

const getAotPoster = (seasonNum, episodeNum) => {
  // lay poster cho attack on titan dua tren so mua va tap
  const season = attackOnTitanData.seasons.find(s => s.season_number === seasonNum);
  const episode = season?.episodes.find(ep => ep.episode_number === episodeNum);
  return episode?.still_path || season?.poster || attackOnTitanData.poster;
};

const CYBERPUNK_SEASONS = {
  1: {
    slug: 'cyberpunk-edgerunners-phan-1',
    label: 'Phần 1 (2022)',
    poster: 'https://phimimg.com/uploads/movies/20261021/cyberpunk-edgerunners-phan-1-poster.webp',
    fallbackEpisodes: [
      'https://player.phimapi.com/player/?url=https://a.kvp1202.com/20261020/IGP52hZy/index.m3u8',
      'https://player.phimapi.com/player/?url=https://a.kvp1202.com/20261020/eaHhEGvc/index.m3u8',
      'https://player.phimapi.com/player/?url=https://a.kvp1202.com/20261020/8IQuUofE/index.m3u8',
      'https://player.phimapi.com/player/?url=https://a.kvp1202.com/20261020/RDJflZFt/index.m3u8',
      'https://player.phimapi.com/player/?url=https://a.kvp1202.com/20261020/I2nEBm8M/index.m3u8',
      'https://player.phimapi.com/player/?url=https://a.kvp1202.com/20261020/kzCckEs7/index.m3u8',
      'https://player.phimapi.com/player/?url=https://a.kvp1202.com/20261020/BvnQHTP7/index.m3u8',
      'https://player.phimapi.com/player/?url=https://a.kvp1202.com/20261020/MZmG6zkp/index.m3u8',
      'https://player.phimapi.com/player/?url=https://a.kvp1202.com/20261020/ewhjC1M1/index.m3u8',
      'https://player.phimapi.com/player/?url=https://a.kvp1202.com/20261020/FLRHc3FB/index.m3u8'
    ].map((link_embed, idx) => ({ name: `Tập ${String(idx + 1).padStart(2, '0')}`, slug: `tap-${idx + 1}`, link_embed }))
  },
  2: {
    slug: 'cyberpunk-edgerunners-phan-2',
    label: 'Phần 2 (2026)',
    poster: 'https://phimimg.com/uploads/movies/20261021/cyberpunk-edgerunners-phan-2-poster.webp',
    fallbackEpisodes: [
      'https://player.phimapi.com/player/?url=https://a.kvp1202.com/20261020/o0MXBFvA/index.m3u8',
      'https://player.phimapi.com/player/?url=https://a.kvp1202.com/20261020/cbxf2dp2/index.m3u8',
      'https://player.phimapi.com/player/?url=https://a.kvp1202.com/20261020/yJ6Kjv7R/index.m3u8',
      'https://player.phimapi.com/player/?url=https://a.kvp1202.com/20261020/rlpxZnWO/index.m3u8',
      'https://player.phimapi.com/player/?url=https://a.kvp1202.com/20261020/MvvfYvh5/index.m3u8',
      'https://player.phimapi.com/player/?url=https://a.kvp1202.com/20261020/4F8zfcv5/index.m3u8',
      'https://player.phimapi.com/player/?url=https://a.kvp1202.com/20261020/3o7QXual/index.m3u8',
      'https://player.phimapi.com/player/?url=https://a.kvp1202.com/20261020/rM8y5H6W/index.m3u8',
      'https://player.phimapi.com/player/?url=https://a.kvp1202.com/20261020/6ycFffHP/index.m3u8',
      'https://player.phimapi.com/player/?url=https://a.kvp1202.com/20261020/K4cEVStc/index.m3u8'
    ].map((link_embed, idx) => ({ name: `Tập ${String(idx + 1).padStart(2, '0')}`, slug: `tap-${idx + 1}`, link_embed }))
  }
};

const INVINCIBLE_SEASONS = [
  { id: 'vn-bat-kha-chien-bai-phan-1', label: 'Phần 1 (2021)' },
  { id: 'vn-bat-kha-chien-bai-phan-2', label: 'Phần 2 (2023)' },
  { id: 'vn-bat-kha-chien-bai-phan-3', label: 'Phần 3 (2025)' },
  { id: 'vn-bat-kha-chien-bai-phan-4', label: 'Phần 4 (2026)' },
  { id: 'vn-bat-kha-chien-bai-tap-dac-biet-ve-atom-eve', label: 'Đặc biệt: Atom Eve' }
];

const KAITO_SEASONS = [
  { id: 'vn-sieu-dao-chich-kaito-kid', label: 'Phần 1: Kaito Kid (2010 • 12 Tập)' },
  { id: 'vn-ao-thuat-gia-kaito-1412', label: 'Phần 2: Kaito 1412 (2014 • 24 Tập)' }
];

const SAO_SEASONS = [
  { id: 'vn-dao-kiem-than-vuc-phan-1', label: 'Phần 1 (2012 • 25 Tập)' },
  { id: 'vn-dao-kiem-than-vuc-phan-2', label: 'Phần 2 (2014 • 24 Tập)' },
  { id: 'vn-dao-kiem-than-vuc-phan-3', label: 'Phần 3: Alicization (2018 • 47 Tập)' },
  { id: 'vn-dao-kiem-than-vuc-extra-edition', label: 'Extra Edition (2013)' },
  { id: 'vn-dao-kiem-than-vuc-ranh-gioi-hu-ao-ngoai-truyen-2', label: 'Ordinal Scale (2017)' },
  { id: 'vn-aria-in-the-starless-night-2021', label: 'Progressive: Đêm Vắng Sao (2021)' },
  { id: 'vn-sword-art-online-progressive-khuc-scherzo-duoi-hoang-hon-am-dam', label: 'Progressive: Hoàng Hôn Ảm Đạm (2022)' }
];

// Trang xem phim
const WatchPage = () => {
  {/* component chinh cua trang xem phim, duoc bao ve boi /route /watch/: id trong app.jsx, nhan id tu url de xac dinh phim nao se duoc chieu */ }
  const { id } = useParams(); {/* lay id tu url, id nay se duoc su dung de xac dinh phim nao se duoc chieu */ }
  const navigate = useNavigate(); {/* hook de dieu huong nguoi dung den trang khac, duoc su dung de tro ve trang truoc khi bam nut back */ }
  const location = useLocation(); {/* hook de lay thong tin ve url hien tai, duoc su dung de lay thong tin ve phim nao se duoc chieu dua tren id tu url */ }

  // Dữ liệu phim từ local tích hợp embed để phát video
  const movieDetails = {
    1: { tmdbId: 1576, title: "Resident Evil (2002)", year: "2002", duration: "1h 40m", desc: "A special military unit fights a powerful, out-of-control supercomputer and hundreds of scientists who have mutated into flesh-eating creatures after a laboratory accident.", ophimEmbed: "https://player.phimapi.com/player/?url=https://s6.kkphimplayer6.com/20250716/TxAyqdyl/index.m3u8" },
    2: { tmdbId: 1577, title: "Resident Evil: Apocalypse (2004)", year: "2004", duration: "1h 34m", desc: "Alice awakens in Raccoon City, only to find it has become infested with zombies and monsters. With the help of Jill Valentine and Carlos Olivera, Alice must find a way out of the city before it is destroyed by a nuclear missile.", ophimEmbed: "https://player.phimapi.com/player/?url=https://s6.kkphimplayer6.com/20250716/6lYohi5e/index.m3u8" },
    3: { tmdbId: 7737, title: "Resident Evil: Extinction (2007)", year: "2007", duration: "1h 34m", desc: "Survivors of the Raccoon City catastrophe travel across the Nevada desert, hoping to make it to Alaska. Alice joins the caravan and their fight against the evil Umbrella Corp.", ophimEmbed: "https://player.phimapi.com/player/?url=https://s6.kkphimplayer6.com/20250716/2EPGZrX6/index.m3u8" },
    4: { tmdbId: 35791, title: "Resident Evil: Afterlife (2010)", year: "2010", duration: "1h 37m", desc: "While still out to destroy the evil Umbrella Corporation, Alice joins a group of survivors living in a prison surrounded by the infected who also want to relocate to the mysterious but supposedly unharmed safe haven known only as Arcadia.", ophimEmbed: "https://player.phimapi.com/player/?url=https://s6.kkphimplayer6.com/20250716/HqHvtiEN/index.m3u8" },
    5: { tmdbId: 71679, title: "Resident Evil: Retribution (2012)", year: "2012", duration: "1h 35m", desc: "Alice fights alongside a resistance movement to regain her freedom from an Umbrella Corporation testing facility.", ophimEmbed: "https://player.phimapi.com/player/?url=https://s6.kkphimplayer6.com/20250716/s06FNZlT/index.m3u8" },
    6: { tmdbId: 173897, title: "Resident Evil: The Final Chapter (2016)", year: "2016", duration: "1h 47m", desc: "Picking up immediately after the events in Resident Evil: Retribution, Alice is the only survivor of what was meant to be humanity's final stand against the undead. Now, she must return to where the nightmare began.", ophimEmbed: "https://player.phimapi.com/player/?url=https://s6.kkphimplayer6.com/20250716/EFe5T6Fu/index.m3u8" },
    7: { tmdbId: 460458, title: "Resident Evil: Welcome to Raccoon City (2021)", year: "2021", duration: "1h 47m", desc: "Once the booming home of pharmaceutical giant Umbrella Corporation, Raccoon City is now a dying Midwestern town. The company's exodus left the city a wasteland...with great evil brewing below the surface. When that evil is unleashed, the townspeople are forever...changed...and a small group of survivors must work together to uncover the truth behind Umbrella and make it through the night.", ophimEmbed: "https://player.phimapi.com/player/?url=https://s2.phim1280.tv/20231021/wiwBfHVR/index.m3u8" },
  };

  // Tự động tạo 100 phần Thám Tử Lừng Danh Conan
  for (let i = 1; i <= 100; i++) { 
    const id = i + 7; 
    movieDetails[id] = { 
      tmdbId: 28808, 
      title: `Thám Tử Lừng Danh Conan - Tập ${i}`, 
      year: "2024", 
      duration: "25m", 
      desc: `Đây là tập ${i} trong chuỗi phim về Thám Tử Lừng Danh Conan.`
    };
  }

  // Phim Galaxy Play (id: 200 - 211)
  const galaxyPlayMovies = { // day la danh sach cac phim galaxy play
    200: { tmdbId: 1571676, title: "Mai", year: "2024", duration: "2h 11m", desc: "Câu chuyện về Mai, một người phụ nữ với quá khứ nhiều tổn thương, gặp gỡ và yêu Dương - chàng trai trẻ đào hoa." },
    201: { tmdbId: 1056126, title: "Nhà Bà Nữ", year: "2023", duration: "1h 42m", desc: "Phim kể về những góc khuất trong gia đình bà Nữ - người phụ nữ bán bánh canh cua nghiêm khắc và áp đặt." },
    202: { tmdbId: 787459, title: "Bố Già", year: "2021", duration: "2h 8m", desc: "Câu chuyện gia đình cảm động về ông Ba Sang, một người cha nghèo gà trống nuôi con nhưng giàu tình thương." },
    203: { tmdbId: 1124863, title: "Đất Rừng Phương Nam", year: "2023", duration: "2h 20m", desc: "Hành trình tìm cha của bé An trên vùng đất Nam Bộ hào hùng trong thời kỳ loạn lạc." },
    204: { tmdbId: 959326, title: "Em Và Trịnh", year: "2022", duration: "2h 16m", desc: "Câu chuyện về cuộc đời của cố nhạc sĩ Trịnh Công Sơn và những nàng thơ đã đi qua đời ông." },
    205: { tmdbId: 699361, title: "Tiệc Trăng Máu", year: "2020", duration: "1h 58m", desc: "Một nhóm bạn thân chơi trò chơi công khai mọi tin nhắn, cuộc gọi trong điện thoại, từ đó những bí mật dần được hé lộ." },
    206: { tmdbId: 618010, title: "Mắt Biếc", year: "2019", duration: "1h 57m", desc: "Chuyện tình đơn phương đẫm nước mắt của Ngạn dành cho Hà Lan - cô gái có đôi mắt biếc." },
    207: { tmdbId: 567973, title: "Hai Phượng", year: "2019", duration: "1h 38m", desc: "Hành trình nghẹt thở của Hai Phượng - một người mẹ từng làm giang hồ, đi tìm lại đứa con gái bị bắt cóc." },
    208: { tmdbId: 597515, title: "Cua Lại Vợ Bầu", year: "2019", duration: "1h 40m", desc: "Chuyện tình của Trọng Thoại và Nhã Linh đứng trước bờ vực tan vỡ khi Nhã Linh mang thai nhưng không rõ của ai." },
    209: { tmdbId: 663745, title: "Gái Già Lắm Chiêu 3", year: "2020", duration: "1h 55m", desc: "Cuộc chiến mẹ chồng nàng dâu đầy hài hước và kịch tính trong gia đình thượng lưu xứ Huế." },
    210: { tmdbId: 637997, title: "Ròm", year: "2019", duration: "1h 19m", desc: "Câu chuyện về Ròm - một cậu bé đường phố làm nghề cò đề, luôn hy vọng trúng số để tìm lại ba mẹ." },
    211: { tmdbId: 405886, title: "Lật Mặt 6: Tấm Vé Định Mệnh", year: "2023", duration: "2h 12m", desc: "Một nhóm bạn thân mua chung một tấm vé số trúng giải đặc biệt, nhưng mọi chuyện trở nên phức tạp khi người giữ vé qua đời." },
    212: { tmdbId: 1057856, title: `Chị Chị Em Em 2`, year: "2023", duration: "1h 45m", desc: `Một cô gái giang hồ tìm cách thay đổi cuộc đời bằng cách tiếp cận và trở thành đệ tử của một đệ nhất mỹ nữ Sài Thành.` },
    213: { tmdbId: 55208, title: `Bẫy Rồng`, year: "2009", duration: "1h 45m", desc: `Trinh, một nữ sát thủ phải hoàn thành hàng loạt nhiệm vụ để cứu con gái bị bắt cóc. Cô thuê những người khác giúp đỡ, trong đó có Quân.` },
    214: { tmdbId: 175447, title: `Lửa Phật`, year: "2013", duration: "1h 45m", desc: `Một vị cao tăng hoàn tục trở về ngôi làng cũ để đối mặt với những ân oán và bảo vệ người dân khỏi cái ác.` },
    215: { tmdbId: 1526531, title: `Hoàng Tử Quỷ`, year: "2025", duration: "1h 45m", desc: `Bộ phim lấy cảm hứng từ tiểu thuyết kinh dị Lý Triều Dị Truyện, kể về những truyền thuyết ma quái thời nhà Lý.` },
    216: { tmdbId: 587001, title: `Hạnh Phúc Của Mẹ`, year: "2019", duration: "1h 45m", desc: `Một người mẹ mắc bệnh hiểm nghèo chuẩn bị hành trang cho đứa con trai mắc chứng tự kỷ trước khi cô qua đời.` },
    217: { tmdbId: 1456587, title: `Phim Hồng`, year: "2025", duration: "1h 45m", desc: `Một thiếu niên bị nhốt trong phòng kín cùng một con kỳ đà đầy bí ẩn.` },
    218: { tmdbId: 464003, title: `Em Chưa 18`, year: "2017", duration: "1h 45m", desc: `Cuộc sống của một tay chơi thay đổi chóng mặt sau khi trải qua tình một đêm với một cô gái chưa đủ 18 tuổi.` },
    219: { tmdbId: 1258626, title: `Lật Mặt 7: Một Điều Ước`, year: "2024", duration: "1h 45m", desc: `Câu chuyện cảm động về một người mẹ già góa bụa và 5 đứa con trưởng thành bận rộn khi bà gặp tai nạn.` },
    222: { tmdbId: 1215106, title: `Làng Địa Ngục`, year: "2025", duration: "1h 45m", desc: `Hàng loạt vụ án mạng rùng rợn xảy ra trong một ngôi làng hẻo lánh, liên quan đến những bí mật đen tối của quá khứ.` },
    223: { tmdbId: 52255, title: `Bi, Đừng Sợ`, year: "2011", duration: "1h 45m", desc: `Câu chuyện về gia đình nhỏ của Bi (6 tuổi) trong một căn nhà cũ ở Hà Nội, với những góc khuất tình cảm phức tạp.` },
    224: { tmdbId: 1510333, title: `Nước, Giấy, Tóc...`, year: "2026", duration: "1h 45m", desc: `Bà sinh ra trong một hang động hơn 60 năm trước. Đôi khi bà mơ thấy mẹ gọi mình về lại nơi hang tối đó.` },
    225: { tmdbId: 414284, title: `Trái Tim Quái Vật`, year: "2015", duration: "1h 45m", desc: `Nam, một kẻ trốn chạy tội giết người, bị cuốn vào trò chơi tử thần trong một căn biệt thự bí ẩn cùng với Huy.` },
    226: { tmdbId: 1056126, title: `Nhà Bà Nữ`, year: "2023", duration: "1h 45m", desc: `Câu chuyện về gia đình bà Nữ bán bánh canh cua, với những mâu thuẫn thế hệ và sự kìm kẹp áp đặt lên con cái.` },
    227: { tmdbId: 19552, title: `Mùi Đu Đủ Xanh`, year: "1993", duration: "1h 45m", desc: `Sài Gòn những năm 50 qua góc nhìn của Mùi, một cô hầu gái nhỏ nhút nhát nhưng tinh tế.` },
    228: { tmdbId: 36266, title: `Xích Lô`, year: "1995", duration: "1h 45m", desc: `Một chàng trai đạp xích lô nghèo khó ở TP.HCM bị cuốn vào vòng xoáy tội lỗi để mưu sinh.` },
    229: { tmdbId: 1618321, title: `Báu Vật Trời Cho`, year: "2026", duration: "1h 45m", desc: `Ngọc, một người mẹ đơn thân, tình cờ gặp lại Hồng - người đã hiến tinh trùng để cô sinh ra đứa con của mình.` },
    232: { tmdbId: 1667685, title: `Quỷ Huyết`, year: "2026", duration: "1h 45m", desc: `Còn và Dương, hai đồ đệ pháp sư lên núi tìm cách cứu mẹ khỏi lời nguyền của Phí Phông - loài ác quỷ khát máu.` },
    233: { tmdbId: 1516884, title: `Quán Trọ Kỳ Nam`, year: "2025", duration: "1h 45m", desc: `Sài Gòn năm 1985, Khang dọn đến nơi ở mới và gặp gỡ Kỳ Nam, một góa phụ bí ẩn mang nhiều tâm sự.` },
    234: { tmdbId: 1218719, title: `Con Ma Nhà Họ Hứa`, year: "1973", duration: "1h 45m", desc: `Một quản gia phát hiện những bí ẩn kinh hoàng đằng sau việc cô con gái lớn của một gia đình giàu có bị nhốt kín trong phòng.` },
    235: { tmdbId: 1163576, title: `Bến Phà Xác Sống`, year: "2023", duration: "1h 45m", desc: `Nhóm người sống sót chạy trốn khỏi đại dịch zombie ở miền Tây Nam Bộ, cố gắng vươn tới chuyến phà cuối cùng.` },
    236: { tmdbId: 1222274, title: `Mõm Đỏ`, year: "2023", duration: "1h 45m", desc: `Sự trở về của Nam và bạn gái Xuân mang đến vô số rắc rối và làm bộc lộ những góc khuất trong gia đình.` },
    237: { tmdbId: 578949, title: `Gái Già Lắm Chiêu`, year: "2018", duration: "1h 45m", desc: `Ms Q, một nữ MC nổi tiếng, vô tình có tình một đêm với chàng trai trẻ tên Jack và bị cuốn vào những rắc rối dở khóc dở cười.` },
    238: { tmdbId: 486912, title: `Cô Ba Sài Gòn`, year: "2017", duration: "1h 45m", desc: `Hành trình xuyên không của Như Ý - một tiểu thư kiêu kỳ ở thập niên 60 đến tương lai để học cách yêu quý tà áo dài truyền thống.` },
    239: { tmdbId: 329851, title: `Để Mai Tính 2`, year: "2014", duration: "1h 45m", desc: `Chị Hội, một doanh nhân chuyển giới, liên tục gặp vận xui mỗi khi đem lòng yêu một chàng trai thẳng.` },
    242: { tmdbId: 1466131, title: `Thiên Thần Hộ Mệnh`, year: "2025", duration: "1h 45m", desc: `Lan chuyển đến một ngôi nhà u ám làm giúp việc và phát hiện ra hàng loạt hiện tượng siêu nhiên kinh hoàng.` },
    243: { tmdbId: 1479953, title: `Chuyến Bay Bão Táp`, year: "2025", duration: "1h 45m", desc: `Một sĩ quan an ninh hàng không phải chiến đấu với nhóm không tặc tàn nhẫn để bảo vệ hành khách trên chuyến bay.` },
    244: { tmdbId: 413416, title: `Cô Hầu Gái`, year: "2016", duration: "1h 45m", desc: `Một cô gái mồ côi làm hầu gái tại một đồn điền cao su ma ám năm 1953 và đánh thức linh hồn người vợ đã khuất.` },
    245: { tmdbId: 1448353, title: `Thám Tử Kiên`, year: "2025", duration: "1h 45m", desc: `Thám tử Kiên điều tra một thi thể không đầu tại một vùng quê dưới triều Nguyễn, với nhiều tình tiết tâm linh bí ẩn.` },
    246: { tmdbId: 1118343, title: `Hoa Hồng Đen`, year: "2023", duration: "1h 45m", desc: `Câu chuyện về một nữ bảo mẫu tên My làm việc cho một gia đình giàu có và dần phát hiện ra bí mật đen tối của họ.` },
    247: { tmdbId: 1437163, title: `Việt Yêu Dấu`, year: "2025", duration: "1h 45m", desc: `Cuộc sống của Đức, người anh em sinh đôi dính liền do hậu quả của chất độc màu da cam, nay đã là một người cha.` },
    248: { tmdbId: 821937, title: `578: Phát Đạn Của Kẻ Điên`, year: "2022", duration: "1h 45m", desc: `Người cha lái xe tải tên Hùng truy lùng những kẻ đã bắt cóc và làm tổn thương con gái nhỏ của mình.` },
    249: { tmdbId: 846586, title: `Việt và Nam`, year: "2024", duration: "1h 45m", desc: `Nam và Việt, hai công nhân mỏ than trẻ tuổi, sống trong tình yêu bí mật trước khi một người lên đường rời quê hương.` },
    252: { tmdbId: 1433321, title: `Quỷ Nhập Tràng`, year: "2025", duration: "1h 30m", desc: `Câu chuyện kinh hoàng về hiện tượng quỷ nhập tràng - khi người chết bất ngờ sống dậy và gieo rắc nỗi sợ hãi cho cả ngôi làng.` },
    253: { tmdbId: 1569904, title: `Trái Tim Tội Lỗi`, year: "2025", duration: "1h 45m", desc: `Một vụ giết người dã man chấn động thị trấn, và mọi nghi ngờ đổ dồn về Sơn - nhân tình của nạn nhân.` },
    254: { tmdbId: 1559846, title: `Nơi Bắt Đầu`, year: "2025", duration: "1h 45m", desc: `Khi đại gia đình ông Quang về quê cải táng, họ vô tình đánh thức những oan nghiệp từ nhiều đời trước.` },
    255: { tmdbId: 387590, title: `Người Cộng Sự`, year: "2013", duration: "1h 45m", desc: `Bộ phim lịch sử dựa trên câu chuyện có thật về tình bạn giữa nhà cách mạng Phan Bội Châu và bác sĩ người Nhật Asaba Sakitaro.` },
    256: { tmdbId: 1566694, title: `Bản Sao Nghịch Giới`, year: "2025", duration: "1h 45m", desc: `Doanh nhân Nhơn tìm đến tà thuật 'Thai Chiêu Tài' để giữ gìn tài sản, nhưng vô tình đánh thức quá khứ kinh hoàng.` },
    257: { tmdbId: 334693, title: `Đoạt Hồn`, year: "2014", duration: "1h 45m", desc: `Một cô bé bị chết đuối dưới sông đột nhiên sống lại, nhưng từ đó những hiện tượng kỳ lạ liên tục xảy ra với gia đình cô.` },
    258: { tmdbId: 1641479, title: `Siêu Cấp Anh Hùng`, year: "2026", duration: "1h 45m", desc: `Một tài xế taxi chật vật kiếm tiền chữa bệnh cho con gái vô tình bị cuốn vào một vụ lừa đảo từ thiện lớn.` },
    'wwz': { tmdbId: 72190, phimapiSlug: 'the-chien-z', title: "World War Z", year: "2013", duration: "1h 56m", desc: "Cựu nhân viên Liên Hợp Quốc Gerry Lane phải đi khắp thế giới trong cuộc chạy đua với thời gian để ngăn chặn đại dịch zombie đang lật đổ quân đội, chính phủ và đe dọa tiêu diệt nhân loại.", ophimEmbed: 'https://player.phimapi.com/player/?url=https://s2.phim1280.tv/20230910/EpnPHqHR/index.m3u8' },
    'ttb': { tmdbId: 396535, phimapiSlug: 'chuyen-tau-sinh-tu', title: "Train to Busan", year: "2016", duration: "1h 58m", desc: "Thiết quân luật được ban bố khi một đợt bùng phát virus bí ẩn đẩy Hàn Quốc vào tình trạng khẩn cấp. Những người trên chuyến tàu tốc hành đến Busan phải chiến đấu để sinh tồn...", ophimEmbed: 'https://player.phimapi.com/player/?url=https://s3.phim1280.tv/20240729/vxyILvLn/index.m3u8' },
    'jp1': { tmdbId: 329, phimapiSlug: 'cong-vien-ky-jura', title: "Công Viên Kỷ Jura Phần 1", year: "1993", duration: "2h 7m", desc: "Một doanh nhân giàu có bí mật tạo ra một công viên giải trí với những con khủng long sống được tái tạo từ ADN tiền sử. Tuy nhiên, khi hệ thống an ninh bị vô hiệu hóa, những con khủng long thoát ra ngoài...", ophimEmbed: 'https://player.phimapi.com/player/?url=https://s6.kkphimplayer6.com/20250717/5dCS4A2E/index.m3u8' },
    'jp2': { tmdbId: 330, phimapiSlug: 'cong-vien-ky-jura-2-the-gioi-bi-mat', title: "Công Viên Kỷ Jura Phần 2", year: "1997", duration: "2h 9m", desc: "Bốn năm sau thảm họa Công Viên Kỷ Jura, tỷ phú John Hammond tiết lộ rằng ông đã nhân giống thêm khủng long tại một địa điểm bí mật. Ian Malcolm cùng nhóm thám hiểm lên đường ghi lại hành vi tự nhiên của chúng...", ophimEmbed: 'https://player.phimapi.com/player/?url=https://s6.kkphimplayer6.com/20250717/LHEgPFhg/index.m3u8' },
    'sat-thu-john-wick': { tmdbId: 245891, title: "Sát Thủ John Wick", year: "2014", duration: "1h 41m", desc: "Sát thủ huyền thoại John Wick tái xuất." },
    'sat-thu-john-wick-2': { tmdbId: 324552, title: "Sát Thủ John Wick 2", year: "2017", duration: "2h 2m", desc: "Sát thủ huyền thoại John Wick tái xuất." },
    'sat-thu-john-wick-3-chuan-bi-chien-tranh': { tmdbId: 458156, title: "Sát Thủ John Wick 3", year: "2019", duration: "2h 11m", desc: "Sát thủ huyền thoại John Wick tái xuất." },
    'sat-thu-john-wick-phan-4': { tmdbId: 603692, title: "Sát Thủ John Wick 4", year: "2023", duration: "2h 49m", desc: "Sát thủ huyền thoại John Wick tái xuất." },
    'khach-san-continental-tu-the-gioi-cua-john-wick': { tmdbId: 938116, title: "Khách Sạn Continental", year: "2023", duration: "1h 30m", desc: "Khách Sạn Continental" },
    'tu-vu-tru-john-wick-ballerina': { tmdbId: 693134, title: "Ballerina", year: "2025", duration: "2h", desc: "Ballerina" },
    'thanh-guom-diet-quy-asakusa': { tmdbId: 85937, title: "Movie: Huyết Quỷ Asakusa", year: "2022", duration: "1h 42m", desc: "Tanjiro đối mặt với Muzan tại Asakusa." },
    'thanh-guom-diet-quy-dinh-thu-tsuzumi': { tmdbId: 85937, title: "Movie: Dinh Thự Tsuzumi", year: "2022", duration: "1h 26m", desc: "Cuộc chiến trong dinh thự với ác quỷ Kyogai." },
    'thanh-guom-diet-quy-nui-nhen-nada': { tmdbId: 85937, title: "Movie: Núi Nhện Nada", year: "2020", duration: "2h 18m", desc: "Sát quỷ đội tiêu diệt gia đình Nhện Quỷ." },
    'thanh-guom-diet-quy-hoi-nghi-tru-cot-dinh-thu-buom-buom': { tmdbId: 85937, title: "Movie: Hội Nghị Trụ Cột", year: "2020", duration: "1h 45m", desc: "Tanjiro bị đưa ra xét xử trước mặt các Trụ Cột." },
    'thanh-guom-diet-quy-chuyen-tau-vo-tan': { tmdbId: 635302, title: "Movie: Chuyến Tàu Vô Tận", year: "2020", duration: "1h 56m", desc: "Sát quỷ đội điều tra sự biến mất bí ẩn trên chuyến tàu vô tận." },
    'thanh-guom-diet-quy-vo-han-thanh': { tmdbId: 1301633, title: "Movie: Vô Hạn Thành", year: "2025", duration: "2h 35m", desc: "Cuộc chiến cuối cùng tại Vô Hạn Thành." },
    'doraemon-doi-ban-than': { tmdbId: 281335, title: "Doraemon: Đôi Bạn Thân", year: "2014", duration: "1h 35m", desc: "Câu chuyện cảm động về tình bạn giữa Nobita và Doraemon." },
    'doraemon-doi-ban-than-2': { tmdbId: 651680, title: "Doraemon: Đôi Bạn Thân 2", year: "2020", duration: "1h 36m", desc: "Nobita quay về quá khứ để gặp lại người bà quá cố." },
    'doraemon-nobita-va-nhung-hiep-si-khong-gian': { tmdbId: 326759, title: "Nobita Và Hiệp Sĩ Không Gian", year: "2015", duration: "1h 40m", desc: "Cuộc phiêu lưu vào không gian của nhóm bạn." },
    'doraemon-nobita-va-nhung-ban-khung-long-moi': { tmdbId: 654203, title: "Nobita Và Những Bạn Khủng Long Mới", year: "2020", duration: "1h 50m", desc: "Chuyến phiêu lưu về thời tiền sử với cặp khủng long song sinh." },
    'doraemon-nobita-va-cuoc-chien-vu-tru-ti-hon': { tmdbId: 785640, title: "Nobita Và Cuộc Chiến Vũ Trụ Tí Hon", year: "2022", duration: "1h 48m", desc: "Cuộc chiến giúp đỡ người bạn ngoài hành tinh bé nhỏ." },
    'doraemon-nobita-va-vung-dat-ly-tuong-tren-bau-troi': { tmdbId: 1042571, title: "Nobita Và Vùng Đất Lý Tưởng", year: "2023", duration: "1h 47m", desc: "Hành trình tìm kiếm Utopia trên bầu trời." },
    'doraemon-nobita-va-binh-doan-nguoi-sat': { tmdbId: 281335, title: "Nobita Và Binh Đoàn Người Sắt", year: "2011", duration: "1h 48m", desc: "Cuộc chiến bảo vệ Trái Đất khỏi binh đoàn Robot ngoài hành tinh." },
    'doraemon-nobita-va-cuoc-dai-thuy-chien-o-xu-so-nguoi-ca': { tmdbId: 281335, title: "Đại Thủy Chiến Người Cá", year: "2010", duration: "1h 40m", desc: "Cuộc phiêu lưu dưới đại dương để bảo vệ tộc người cá." }
  };

  // Add Cyberpunk 10 episodes per season
  for (let i = 1; i <= 10; i++) {
    movieDetails[`cp-${i}`] = {
      tmdbId: 105248,
      title: `Cyberpunk: Edgerunners - Phần 1 - Tập ${i}`,
      year: "2022",
      duration: "25m",
      poster: CYBERPUNK_SEASONS[1].poster,
      desc: `Theo chân một cậu bé đường phố cố gắng sống sót trong một thành phố ám ảnh bởi công nghệ và sự thay đổi cơ thể. Với việc đánh mất mọi thứ, cậu đã chọn cách sống sót bằng cách trở thành một 'edgerunner' - lính đánh thuê.`
    };
    movieDetails[`cp2-${i}`] = {
      tmdbId: 105248,
      title: `Cyberpunk: Edgerunners - Phần 2 - Tập ${i}`,
      year: "2026",
      duration: "25m",
      poster: CYBERPUNK_SEASONS[2].poster,
      desc: `Phần 2 tiếp tục câu chuyện tại Night City với những cuộc chiến khốc liệt mới của thế giới ngầm Cyberpunk.`
    };
  }

  Object.assign(movieDetails, galaxyPlayMovies);

  // Channel definitions for VTV1..VTV9 (ids 900..908)
  // Each channel can have a programs list. For demo we reuse /videoplayback.mp4
  // For demo/testing each channel has an array of programs. In production, replace src with real HLS/MP4 URLs.
  // mk: create program entry with a primary static file under /videos/ and a fallback to the shared playback file
  const mk = (show, n) => {
    const filePrimary = `/videos/${show}_${n}.mp4`;
    const fallback = `/videoplayback.mp4?show=${show}&ep=${n}`;
    return {
      id: `${show}-${n}`,
      title: `${show === 'shin' ? `Shin - Tập ${n}` : `Gameshow - Tập ${n}`}`,
      filePrimary,
      fallback,
      poster: `/${show}_${n}.svg`
    };
  };
  const channelMap = {
    // VTV1: embed YouTube playlist for Ông Trùm (uses provided playlist)
    900: {
      title: 'VTV1', stream: '/videoplayback.mp4', programs: [
        {
          id: 'ongtrum-1', title: 'Ông Trùm - Tập 1', embed: 'https://www.youtube.com/embed/xT3qQO0jark?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/xT3qQO0jark/hqdefault.jpg'
        },
        { id: 'ongtrum-2', title: 'Ông Trùm - Tập 2', embed: 'https://www.youtube.com/embed/V-pKm_-5lkI?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/V-pKm_-5lkI/hqdefault.jpg' },
        { id: 'ongtrum-3', title: 'Ông Trùm - Tập 3', embed: 'https://www.youtube.com/embed/_J5TtH_N4mQ?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/_J5TtH_N4mQ/hqdefault.jpg' },
        { id: 'ongtrum-4', title: 'Ông Trùm - Tập 4', embed: 'https://www.youtube.com/embed/vyCVKHnq2Yw?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/vyCVKHnq2Yw/hqdefault.jpg' },
        { id: 'ongtrum-5', title: 'Ông Trùm - Tập 5', embed: 'https://www.youtube.com/embed/Wf6-5-5eoP0?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/Wf6-5-5eoP0/hqdefault.jpg' },
        { id: 'ongtrum-6', title: 'Ông Trùm - Tập 6', embed: 'https://www.youtube.com/embed/_LFaQkxpp9Q?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/_LFaQkxpp9Q/hqdefault.jpg' },
        { id: 'ongtrum-7', title: 'Ông Trùm - Tập 7', embed: 'https://www.youtube.com/embed/bJCNxzstrg0?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/bJCNxzstrg0/hqdefault.jpg' },
        { id: 'ongtrum-8', title: 'Ông Trùm - Tập 8', embed: 'https://www.youtube.com/embed/ysQWsX6XGgI?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/ysQWsX6XGgI/hqdefault.jpg' },
        { id: 'ongtrum-9', title: 'Ông Trùm - Tập 9', embed: 'https://www.youtube.com/embed/vPmZ8Ezs1Dg?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/vPmZ8Ezs1Dg/hqdefault.jpg' },
        { id: 'ongtrum-10', title: 'Ông Trùm - Tập 10', embed: 'https://www.youtube.com/embed/ts7wHkCt1TY?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/ts7wHkCt1TY/hqdefault.jpg' },
        { id: 'ongtrum-11', title: 'Ông Trùm - Tập 11', embed: 'https://www.youtube.com/embed/8CMAt5Twohc?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/8CMAt5Twohc/hqdefault.jpg' },
        { id: 'ongtrum-12', title: 'Ông Trùm - Tập 12', embed: 'https://www.youtube.com/embed/fSUPiCr-SVs?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/fSUPiCr-SVs/hqdefault.jpg' },
        { id: 'ongtrum-13', title: 'Ông Trùm - Tập 13', embed: 'https://www.youtube.com/embed/IIhsUhrEK8E?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/IIhsUhrEK8E/hqdefault.jpg' },
        { id: 'ongtrum-14', title: 'Ông Trùm - Tập 14', embed: 'https://www.youtube.com/embed/kdUCaqXiHGE?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/kdUCaqXiHGE/hqdefault.jpg' },
        { id: 'ongtrum-15', title: 'Ông Trùm - Tập 15', embed: 'https://www.youtube.com/embed/hFaCQ8AWlXQ?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/hFaCQ8AWlXQ/hqdefault.jpg' },
        { id: 'ongtrum-16', title: 'Ông Trùm - Tập 16', embed: 'https://www.youtube.com/embed/rKYDoziZvAc?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/rKYDoziZvAc/hqdefault.jpg' },
        { id: 'ongtrum-17', title: 'Ông Trùm - Tập 17', embed: 'https://www.youtube.com/embed/V_NEsSMOY_M?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/V_NEsSMOY_M/hqdefault.jpg' },
        { id: 'ongtrum-18', title: 'Ông Trùm - Tập 18', embed: 'https://www.youtube.com/embed/llqmCoRHaME?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/llqmCoRHaME/hqdefault.jpg' },
        { id: 'ongtrum-19', title: 'Ông Trùm - Tập 19', embed: 'https://www.youtube.com/embed/1h8aV6epSLg?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/1h8aV6epSLg/hqdefault.jpg' },
        { id: 'ongtrum-20', title: 'Ông Trùm - Tập 20', embed: 'https://www.youtube.com/embed/6jzE-9GdKp4?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/6jzE-9GdKp4/hqdefault.jpg' },
        { id: 'ongtrum-21', title: 'Ông Trùm - Tập 21', embed: 'https://www.youtube.com/embed/7jv8Zlcgyuw?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/7jv8Zlcgyuw/hqdefault.jpg' },
        { id: 'ongtrum-22', title: 'Ông Trùm - Tập 22', embed: 'https://www.youtube.com/embed/VI7j0eOdoI4?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/VI7j0eOdoI4/hqdefault.jpg' },
        { id: 'ongtrum-23', title: 'Ông Trùm - Tập 23', embed: 'https://www.youtube.com/embed/mEfOjVuybig?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/mEfOjVuybig/hqdefault.jpg' },
        { id: 'ongtrum-24', title: 'Ông Trùm - Tập 24', embed: 'https://www.youtube.com/embed/zOn559_jsLc?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/zOn559_jsLc/hqdefault.jpg' },
        { id: 'ongtrum-25', title: 'Ông Trùm - Tập 25', embed: 'https://www.youtube.com/embed/yK6IPeqrTMY?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/yK6IPeqrTMY/hqdefault.jpg' },
        { id: 'ongtrum-26', title: 'Ông Trùm - Tập 26', embed: 'https://www.youtube.com/embed/z-zXZXv5Fuc?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/z-zXZXv5Fuc/hqdefault.jpg' },
        { id: 'ongtrum-27', title: 'Ông Trùm - Tập 27', embed: 'https://www.youtube.com/embed/GtuTNKagbZk?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/GtuTNKagbZk/hqdefault.jpg' },
        { id: 'ongtrum-28', title: 'Ông Trùm - Tập 28', embed: 'https://www.youtube.com/embed/SIkNHrfcuP4?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/SIkNHrfcuP4/hqdefault.jpg' },
        { id: 'ongtrum-29', title: 'Ông Trùm - Tập 29', embed: 'https://www.youtube.com/embed/qkvvag0UvCs?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/qkvvag0UvCs/hqdefault.jpg' },
        { id: 'ongtrum-30', title: 'Ông Trùm - Tập 30', embed: 'https://www.youtube.com/embed/9ojVYUZ71yc?autoplay=1&rel=0', poster: 'https://img.youtube.com/vi/9ojVYUZ71yc/hqdefault.jpg' }
      ]
    },
    901: { title: 'VTV2', stream: '/videoplayback.mp4', programs: [mk('gamelive', 1), mk('gamelive', 3), mk('shin', 3)] },
    902: { title: 'VTV3', stream: '/videoplayback.mp4', programs: [mk('shin', 4), mk('shin', 5), mk('gamelive', 4)] },
    903: { title: 'VTV4', stream: '/videoplayback.mp4', programs: [mk('gamelive', 2), mk('shin', 6)] },
    904: { title: 'VTV5', stream: '/videoplayback.mp4', programs: [mk('shin', 7), mk('gamelive', 5)] },
    905: { title: 'VTV6', stream: '/videoplayback.mp4', programs: [mk('gamelive', 6), mk('shin', 8), mk('shin', 9)] },
    906: { title: 'VTV7', stream: '/videoplayback.mp4', programs: [mk('shin', 10), mk('gamelive', 7)] },
    907: { title: 'VTV8', stream: '/videoplayback.mp4', programs: [mk('gamelive', 8), mk('shin', 11)] },
    908: { title: 'VTV9', stream: '/videoplayback.mp4', programs: [mk('shin', 12), mk('gamelive', 9)] }
  };

  const formatSlugTitle = (rawId) => {
    const clean = String(rawId || '').replace(/^(vn|nc)-/, '');
    if (!clean) return 'Đang tải phim...';
    return clean
      .split('-')
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };

  // Lấy dữ liệu phim
  const isDynamicVn = Boolean(id && (id.toString().startsWith('vn-') || id.toString().startsWith('nc-')));
  const curatedMatch = CURATED_MOVIES.find((m) => String(m.id) === String(id));
  let movie = movieDetails[id] || (isDynamicVn ? {
    title: location.state?.movie?.rawTitle || location.state?.movie?.title || formatSlugTitle(id),
    year: '',
    duration: 'Đang tải...',
    desc: 'Đang tải thông tin chi tiết của phim...',
    poster: location.state?.movie?.image || ''
  } : movieDetails[1]);

  if (!movie.poster && curatedMatch?.image) {
    movie = { ...movie, poster: curatedMatch.image };
  }

  if (id && SHAUN_SEASONS_DATA[String(id)]) {
    const shaunSeason = SHAUN_SEASONS_DATA[String(id)];
    movie = {
      title: shaunSeason.title,
      originTitle: shaunSeason.originTitle,
      year: shaunSeason.year,
      duration: shaunSeason.duration,
      quality: shaunSeason.quality,
      lang: shaunSeason.lang,
      desc: shaunSeason.desc,
      poster: shaunSeason.poster
    };
  }

  if (id && id.toString().startsWith('sao-')) {
    const parts = id.toString().split('-');
    const season = parts[1];
    const episode = parts[2];
    movie = {
      tmdbId: 'tt2250192',
      title: `Sword Art Online - Phần ${season} Tập ${episode}`,
      year: season === '1' ? '2012' : (season === '2' ? '2014' : '2018'),
      duration: '24m',
      desc: 'Câu chuyện về những người chơi bị mắc kẹt trong thế giới game thực tế ảo, nơi cái chết trong game đồng nghĩa với cái chết ngoài đời thực.'
    };
  }

  if (id && id.toString().startsWith('aot-')) {
    const parts = id.toString().split('-');
    const season = parseInt(parts[1].substring(1), 10); // Remove 's' prefix: s1 -> 1
    const episode = parseInt(parts[2].substring(2), 10); // Remove 'ep' prefix: ep5 -> 5
    movie = {
      tmdbId: 1425,
      title: `Attack on Titan - Phần ${season} Tập ${episode}`,
      year: season === 1 ? '2013' : (season === 2 ? '2017' : (season === 3 ? '2018' : '2020')),
      duration: '24m',
      desc: 'Một thế hệ con người sống bên trong những bức tường khổng lồ vì sợ quái vật Titan ăn thịt người. Cuộc đấu tranh tuyệt vọng này sẽ mở ra những bí mật không tưởng.',
      poster: getAotPoster(season, episode)
    };
  }

  // neu id channel (900..908) thi override movie thanh object channel de hien thi thong tin va stream channel thay vi phim
  if (channelMap[parseInt(id)]) {
    movie = { title: channelMap[parseInt(id)].title, year: 'Live', duration: 'Live', desc: `${channelMap[parseInt(id)].title} - Phát sóng trực tiếp` };
  }

  const isCyberpunkRoute = Boolean(
    id && (
      id.toString().startsWith('cp-') ||
      id.toString().startsWith('cp2-') ||
      id.toString() === 'vn-cyberpunk-edgerunners-phan-1' ||
      id.toString() === 'vn-cyberpunk-edgerunners-phan-2'
    )
  );
  const currentCyberpunkSeason =
    id?.toString().startsWith('cp2-') || id?.toString() === 'vn-cyberpunk-edgerunners-phan-2'
      ? 2
      : 1;
  const isInvincibleRoute = INVINCIBLE_SEASONS.some((s) => s.id === String(id));
  const isKaitoRoute = KAITO_SEASONS.some((s) => s.id === String(id));
  const isSaoRoute = Boolean(
    (id && id.toString().startsWith('sao-')) ||
    SAO_SEASONS.some((s) => s.id === String(id))
  );
  const currentSaoRouteId = id?.toString().startsWith('sao-')
    ? `vn-dao-kiem-than-vuc-phan-${parseInt(id.toString().split('-')[1], 10) || 1}`
    : String(id);
  const isShaunRoute = SHAUN_SEASON_NAV.some((s) => s.id === String(id));
  const [embedUrl, setEmbedUrl] = React.useState("");
  const [embedBaseUrl, setEmbedBaseUrl] = React.useState("");
  const [m3u8Url, setM3u8Url] = React.useState("");
  const [hlsFailed, setHlsFailed] = React.useState(false);
  const [autoNextEnabled, setAutoNextEnabled] = React.useState(() => localStorage.getItem('vibio_auto_next') !== 'false');
  const [pendingNext, setPendingNext] = React.useState(null);
  const [dynamicMovie, setDynamicMovie] = React.useState(null);
  const [dynamicEpisodes, setDynamicEpisodes] = React.useState([]);
  const [selectedEpisodeIndex, setSelectedEpisodeIndex] = React.useState(0);
  const [isChannel, setIsChannel] = React.useState(false);
  const [channelStream, setChannelStream] = React.useState("");
  const [channelPrograms, setChannelPrograms] = React.useState([]);
  const [selectedProgram, setSelectedProgram] = React.useState(null);
  const [channelEmbedUrl, setChannelEmbedUrl] = React.useState("");
  const [channelPlayRequested, setChannelPlayRequested] = React.useState(false);
  const [modalUrl, setModalUrl] = useState('');
  const [showEmbedModal, setShowEmbedModal] = useState(false);
  const ytPlayerRef = useRef(null);
  const ytPlayerInstanceRef = useRef(null);
  const videoRef = useRef(null);
  const hlsVideoRef = useRef(null);
  const hlsInstanceRef = useRef(null);
  const [resolution, setResolution] = React.useState(localStorage.getItem('vibio_resolution') || 'Auto');
  const [videoTime, setVideoTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);

  const RESOLUTIONS = ['Auto', '144p', '240p', '360p', '480p', '720p', '1080p', '4K'];

  const extractM3u8Url = (embedLink, explicitM3u8 = '') => {
    if (explicitM3u8 && (explicitM3u8.includes('.m3u8') || /\.(mp4|webm|ogg)(\?.*)?$/i.test(explicitM3u8))) {
      return explicitM3u8;
    }
    if (!embedLink) return '';
    try {
      const u = new URL(embedLink);
      const paramUrl = u.searchParams.get('url');
      if (paramUrl && (paramUrl.includes('.m3u8') || /\.(mp4|webm|ogg)(\?.*)?$/i.test(paramUrl))) return paramUrl;
    } catch { /* ignore */ }
    return '';
  };

  const setPlaybackSource = (embedLink, explicitM3u8 = '') => {
    setHlsFailed(false);
    setPendingNext(null);
    setEmbedBaseUrl(embedLink || '');
    setEmbedUrl(embedLink ? applyResolutionToUrl(embedLink, resolution) : '');
    setM3u8Url(extractM3u8Url(embedLink, explicitM3u8));
  };

  useEffect(() => {
    setDynamicMovie(null);
    setDynamicEpisodes([]);
    setSelectedEpisodeIndex(0);
    setPendingNext(null);
    setM3u8Url('');
    setHlsFailed(false);
    // Cuộn đến chi tiết hoặc lên đầu trang khi tải xong
    if (location.hash === '#details') {
      setTimeout(() => {
        const el = document.getElementById('details');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    } else {
      window.scrollTo(0, 0);
    }

    const fetchEmbed = async () => {
      // If this id belongs to a channel, use video element stream instead of embed lookup
      if (channelMap[parseInt(id)]) {
        setIsChannel(true);
        const ch = channelMap[parseInt(id)];
        const programs = ch.programs || [];
        setChannelPrograms(programs);
        // Check for ?ep=N query param to open a specific episode
        const searchParams = new URLSearchParams(location.search || window.location.search);
        const epParam = searchParams.get('ep');
        // neu o day stream video se bi autoplay, de stream trong channel programs de tranh autoplay o day
        setSelectedProgram(null);
        setChannelEmbedUrl('');
        let stream = ch.stream;
        if (programs.length > 0) {
          let firstIndex = 0;
          if (epParam) {
            const found = programs.findIndex(p => String(p.id).endsWith(`-${epParam}`) || String(p.id) === `ongtrum-${epParam}` || String(p.id).includes(`ep=${epParam}`));
            if (found >= 0) firstIndex = found;
          }
          const first = programs[firstIndex];
          setSelectedProgram(first);
          if (first.embed) {
            // Special handling for Ông Trùm (channel 900) — use Ophim API directly
            if (first.id && first.id.startsWith('ongtrum-')) {
              const idx = epParam ? Math.max(0, parseInt(epParam, 10) - 1 || 0) : parseInt(first.id.split('-')[1]) - 1;
              fetch(mediaProxyUrl('s3', '/v1/api/phim/ong-trum'))
                .then(res => res.json())
                .then(data => {
                  const embedLink = data?.data?.item?.episodes?.[0]?.server_data?.[idx]?.link_embed;
                  if (embedLink) {
                    setChannelEmbedUrl(embedLink);
                    setChannelPlayRequested(true);
                    setChannelStream('');
                  }
                })
                .catch(err => console.error('Ophim fetch error:', err));
              stream = '';
            } else if (String(first.embed).includes('videoseries')) {
              // YouTube playlist (non-Ông Trùm)
              if (epParam) {
                try {
                  const fu = new URL(first.embed);
                  const listId = fu.searchParams.get('list');
                  const nue = new URL('https://www.youtube.com/embed/videoseries');
                  nue.searchParams.set('list', listId);
                  nue.searchParams.set('autoplay', '1');
                  nue.searchParams.set('rel', '0');
                  nue.searchParams.set('origin', window.location.origin);
                  const idx = Math.max(0, parseInt(epParam, 10) - 1 || 0);
                  nue.searchParams.set('index', String(idx));
                  const embedStart = nue.toString();
                  setChannelEmbedUrl(embedStart);
                  setChannelPlayRequested(true);
                  stream = '';
                } catch {
                  stream = '';
                }
              } else {
                // do not auto-set channelEmbedUrl to avoid autoplay/black-screen issues
                stream = '';
              }
            } else {
              // Ensure origin param is present for YouTube embeds (helps on localhost)
              try {
                const u = new URL(first.embed);
                if (!u.searchParams.has('origin')) u.searchParams.set('origin', window.location.origin);
                u.searchParams.set('rel', '0');
                setChannelEmbedUrl(u.toString());
              } catch {
                setChannelEmbedUrl(first.embed);
              }
              stream = '';
            }

            if (!stream) stream = first.filePrimary || '';
          } else if (first.fallback) {
            stream = first.fallback;
          } else if (first.src) {
            stream = first.src;
          }
        }
        // If no stream or embed was successfully resolved, fall back to the channel's default stream
        if (!stream) stream = ch.stream || '/videoplayback.mp4';
        setChannelStream(stream ? stream + (resolution && resolution !== 'Auto' ? `&quality=${resolution}` : '') : '');
        return;
      }
      setIsChannel(false);
      setChannelPrograms([]);
      setSelectedProgram(null);

      if (id && SHAUN_SEASONS_DATA[String(id)]) {
        const shaunSeason = SHAUN_SEASONS_DATA[String(id)];
        const eps = shaunSeason.episodes || [];
        const searchParams = new URLSearchParams(location.search || window.location.search);
        const epParam = parseInt(searchParams.get('ep') || '1', 10);
        const startIdx = !Number.isNaN(epParam) && epParam >= 1 ? Math.min(epParam - 1, Math.max(0, eps.length - 1)) : 0;
        const firstEp = eps[startIdx] || eps[0];

        setDynamicEpisodes(eps);
        setSelectedEpisodeIndex(startIdx);
        setDynamicMovie({
          title: firstEp ? `${shaunSeason.title} — ${firstEp.name}` : shaunSeason.title,
          originTitle: shaunSeason.originTitle,
          year: shaunSeason.year,
          duration: shaunSeason.duration,
          quality: shaunSeason.quality,
          lang: shaunSeason.lang,
          episodeCurrent: `${eps.length}/${eps.length} Tập`,
          desc: shaunSeason.desc,
          poster: shaunSeason.poster
        });
        if (firstEp?.link_m3u8 || firstEp?.link_embed) {
          setPlaybackSource(firstEp.link_embed || '', firstEp.link_m3u8 || '');
        }
        return;
      }

      if (id && id.toString().startsWith('vn-')) {
        const slug = id.toString().replace('vn-', '');
        let fallbackSearchTitle = '';
        try {
          const detailRes = await fetch(mediaProxyUrl('s1', `/phim/${slug}`));
          const detailData = await detailRes.json();
          if (detailData?.movie) {
            fallbackSearchTitle = detailData.movie.name || detailData.movie.origin_name || '';
            const rawTime = (detailData.movie.time || '').trim();
            const hasValidTime = /\d/.test(rawTime);
            const cleanDuration = hasValidTime
              ? rawTime
              : (detailData.movie.episode_current || 'Full HD');
            setDynamicMovie({
              title: detailData.movie.name || formatSlugTitle(id),
              originTitle: detailData.movie.origin_name || '',
              year: detailData.movie.year || '',
              duration: cleanDuration,
              quality: detailData.movie.quality || 'HD',
              lang: detailData.movie.lang || '',
              episodeCurrent: detailData.movie.episode_current || '',
              desc: detailData.movie.content
                ? detailData.movie.content.replace(/<[^>]*>?/gm, '').trim()
                : 'Đang cập nhật nội dung phim.',
              poster: resolvePosterUrl(detailData.movie.poster_url || detailData.movie.thumb_url)
            });
          }
          const serverData = detailData?.episodes?.[0]?.server_data || [];
          setDynamicEpisodes(serverData);
          if (serverData[0]?.link_embed || serverData[0]?.link_m3u8) {
            setPlaybackSource(serverData[0].link_embed || '', serverData[0].link_m3u8 || '');
            return;
          }
        } catch (error) {
          console.error("Lỗi khi fetch API phim Việt từ PhimAPI:", error);
        }
        // Fallback sang NguonC nếu PhimAPI chưa có nguồn phát
        try {
          const searchTerm = fallbackSearchTitle || formatSlugTitle(id);
          const ncSearch = await fetch(mediaProxyUrl('s2', `/api/films/search?keyword=${encodeURIComponent(searchTerm)}`));
          const ncData = await ncSearch.json();
          const firstSlug = ncData?.items?.[0]?.slug;
          if (firstSlug) {
            const ncDetailRes = await fetch(mediaProxyUrl('s2', `/api/film/${firstSlug}`));
            const ncDetail = await ncDetailRes.json();
            const ncEps = (ncDetail?.movie?.episodes?.[0]?.items || []).map((ep, idx) => ({
              name: ep.name || `Tập ${idx + 1}`,
              slug: ep.slug || `tap-${idx + 1}`,
              link_embed: ep.embed || '',
              link_m3u8: ep.m3u8 || ''
            }));
            if (ncEps[0]?.link_embed || ncEps[0]?.link_m3u8) {
              setDynamicEpisodes(ncEps);
              setPlaybackSource(ncEps[0].link_embed || '', ncEps[0].link_m3u8 || '');
              return;
            }
          }
        } catch { /* ignore NguonC fallback error */ }
        setM3u8Url('');
        setEmbedBaseUrl('NOT_FOUND');
        setEmbedUrl('NOT_FOUND');
      } else if (id && id.toString().startsWith('nc-')) {
        const slug = id.toString().replace('nc-', '');
        let fallbackSearchTitle = '';
        try {
          const detailRes = await fetch(mediaProxyUrl('s2', `/api/film/${slug}`));
          const detailData = await detailRes.json();
          const m = detailData?.movie;
          if (m) {
            fallbackSearchTitle = m.name || m.original_name || '';
            const rawTime = (m.time || '').trim();
            const hasValidTime = /\d/.test(rawTime);
            const cleanDuration = hasValidTime
              ? rawTime
              : (m.current_episode || 'Full HD');
            setDynamicMovie({
              title: m.name || formatSlugTitle(id),
              originTitle: m.original_name || '',
              year: m.created ? String(m.created).slice(0, 4) : '',
              duration: cleanDuration,
              quality: m.quality || 'HD',
              lang: m.language || '',
              episodeCurrent: m.current_episode || '',
              desc: m.description
                ? m.description.replace(/<[^>]*>?/gm, '').trim()
                : 'Đang cập nhật nội dung phim.',
              poster: resolvePosterUrl(m.poster_url || m.thumb_url)
            });
          }
          const rawItems = detailData?.movie?.episodes?.[0]?.items || [];
          const normalizedEps = rawItems.map((ep, idx) => ({
            name: ep.name || `Tập ${idx + 1}`,
            slug: ep.slug || `tap-${idx + 1}`,
            link_embed: ep.embed || '',
            link_m3u8: ep.m3u8 || ''
          }));
          setDynamicEpisodes(normalizedEps);
          if (normalizedEps[0]?.link_embed || normalizedEps[0]?.link_m3u8) {
            setPlaybackSource(normalizedEps[0].link_embed || '', normalizedEps[0].link_m3u8 || '');
            return;
          }
        } catch (error) {
          console.error('Lỗi khi fetch API phim từ NguonC:', error);
        }
        // Fallback sang PhimAPI nếu NguonC chưa có nguồn phát
        try {
          const searchTerm = fallbackSearchTitle || formatSlugTitle(id);
          const pSearch = await fetch(mediaProxyUrl('s1', `/v1/api/tim-kiem?keyword=${encodeURIComponent(searchTerm)}&limit=5`));
          const pData = await pSearch.json();
          const firstSlug = pData?.data?.items?.[0]?.slug;
          if (firstSlug) {
            const pDetailRes = await fetch(mediaProxyUrl('s1', `/phim/${firstSlug}`));
            const pDetail = await pDetailRes.json();
            const serverData = pDetail?.episodes?.[0]?.server_data || [];
            if (serverData[0]?.link_embed || serverData[0]?.link_m3u8) {
              setDynamicEpisodes(serverData);
              setPlaybackSource(serverData[0].link_embed || '', serverData[0].link_m3u8 || '');
              return;
            }
          }
        } catch { /* ignore PhimAPI fallback error */ }
        setM3u8Url('');
        setEmbedBaseUrl('NOT_FOUND');
        setEmbedUrl('NOT_FOUND');
      } else if (parseInt(id) >= 200 && parseInt(id) <= 258) {
        // Xử lý riêng cho phim Việt Nam (Galaxy Play)
        const cleanTitle = movie.title.replace(/\s\(\d{4}\)$/, '').trim();
        const movieYear = parseInt(movie.year);
        const movieTmdbId = String(movie.tmdbId);

        try {
          // 1. Thử tìm trên Ophim API (ưu tiên vì có TMDB ID để so khớp chính xác)
          const ophimSearchRes = await fetch(mediaProxyUrl('s3', `/v1/api/tim-kiem?keyword=${encodeURIComponent(cleanTitle)}`));
          const ophimSearchData = await ophimSearchRes.json();
          if (ophimSearchData?.data?.items?.length > 0) {
            // Tìm phim khớp TMDB ID trước, rồi mới so khớp năm + tên
            const exactMatch = ophimSearchData.data.items.find(item =>
              item.tmdb?.id && String(item.tmdb.id) === movieTmdbId
            );
            const yearMatch = ophimSearchData.data.items.find(item =>
              item.year === movieYear && item.name?.toLowerCase().includes(cleanTitle.toLowerCase())
            );
            const nameMatch = ophimSearchData.data.items.find(item =>
              item.name === cleanTitle
            );
            const bestMatch = exactMatch || yearMatch || nameMatch;

            if (bestMatch) {
              const ophimDetailRes = await fetch(mediaProxyUrl('s3', `/v1/api/phim/${bestMatch.slug}`));
              const ophimDetailData = await ophimDetailRes.json();
              if (ophimDetailData?.data?.item?.episodes?.[0]?.server_data?.[0]?.link_embed) {
                setEmbedBaseUrl(ophimDetailData.data.item.episodes[0].server_data[0].link_embed);
                setEmbedUrl(applyResolutionToUrl(ophimDetailData.data.item.episodes[0].server_data[0].link_embed, resolution));
                return;
              }
            }
          }

          // 2. Thử tìm trên NguonC API nếu Ophim không có
          const nguoncSearchRes = await fetch(mediaProxyUrl('s2', `/api/films/search?keyword=${encodeURIComponent(cleanTitle)}`));
          const nguoncSearchData = await nguoncSearchRes.json();
          if (nguoncSearchData?.items?.length > 0) {
            // So khớp theo tên chính xác hoặc năm sản xuất
            const bestNguonc = nguoncSearchData.items.find(item =>
              item.name === cleanTitle && (!item.year || item.year === movieYear)
            ) || nguoncSearchData.items.find(item =>
              item.name?.includes(cleanTitle) && item.year === movieYear
            );

            if (bestNguonc) {
              const nguoncDetailRes = await fetch(mediaProxyUrl('s2', `/api/film/${bestNguonc.slug}`));
              const nguoncDetailData = await nguoncDetailRes.json();
              if (nguoncDetailData?.movie?.episodes?.[0]?.items?.[0]?.embed) {
                setEmbedBaseUrl(nguoncDetailData.movie.episodes[0].items[0].embed);
                setEmbedUrl(applyResolutionToUrl(nguoncDetailData.movie.episodes[0].items[0].embed, resolution));
                return;
              }
            }
          }
        } catch (error) {
          console.error("Lỗi khi fetch API phim Việt:", error);
        }

        try {
          // 3. Thử tìm trên PhimAPI
          const phimapiSearchRes = await fetch(mediaProxyUrl('s1', `/v1/api/tim-kiem?keyword=${encodeURIComponent(cleanTitle)}&limit=10`));
          const phimapiSearchData = await phimapiSearchRes.json();
          if (phimapiSearchData?.data?.items?.length > 0) {
            const bestPhimapi = phimapiSearchData.data.items.find(item =>
              item.name === cleanTitle && (!item.year || parseInt(item.year) === movieYear)
            ) || phimapiSearchData.data.items.find(item =>
              item.name?.includes(cleanTitle)
            );

            if (bestPhimapi) {
              const detailRes = await fetch(mediaProxyUrl('s1', `/phim/${bestPhimapi.slug}`));
              const detailData = await detailRes.json();
              if (detailData?.episodes?.[0]?.server_data?.[0]?.link_embed) {
                setEmbedBaseUrl(detailData.episodes[0].server_data[0].link_embed);
                setEmbedUrl(applyResolutionToUrl(detailData.episodes[0].server_data[0].link_embed, resolution));
                return;
              }
            }
          }
        } catch (error) {
          console.error("Lỗi khi fetch API PhimAPI:", error);
        }

        // 4. Nếu không tìm thấy, set URL thành NOT_FOUND
        setEmbedBaseUrl('NOT_FOUND');
        setEmbedUrl('NOT_FOUND');

      } else if (parseInt(id) >= 8 && parseInt(id) <= 107) {
        // Phim Thám Tử Lừng Danh Conan
        try {
          const epIndex = parseInt(id) - 8;
          const detailRes = await fetch(mediaProxyUrl('s1', '/phim/tham-tu-lung-danh-conan'));
          const detailData = await detailRes.json();
          const epData = detailData?.episodes?.[0]?.server_data?.[epIndex];
          if (epData?.link_embed || epData?.link_m3u8) {
            setPlaybackSource(epData.link_embed || '', epData.link_m3u8 || '');
            return;
          }
        } catch (e) {
          console.error("Lỗi khi lấy link Conan:", e);
        }
        const base = `https://www.youtube.com/embed/9G3Xg_v1GGE?autoplay=1`;
        setEmbedBaseUrl(base);
        setEmbedUrl(applyResolutionToUrl(base, resolution));
      } else {
        // Phim quốc tế
        let finalUrl = '';

        // Nếu phim có slug PhimAPI, ưu tiên lấy link embed mới nhất từ PhimAPI trước
        if (movie.phimapiSlug) {
          try {
            const detailRes = await fetch(mediaProxyUrl('s1', `/phim/${movie.phimapiSlug}`));
            const detailData = await detailRes.json();
            const epData = detailData?.episodes?.[0]?.server_data?.[0];
            if (epData?.link_embed || epData?.link_m3u8) {
              setPlaybackSource(epData.link_embed || '', epData.link_m3u8 || '');
              return;
            }
          } catch (err) {
            console.error(`Lỗi khi lấy link PhimAPI cho ${movie.phimapiSlug}:`, err);
          }
        }

        // Nếu phim có link embed dự phòng sẵn, dùng luôn
        if (movie.ophimEmbed) {
          finalUrl = movie.ophimEmbed;
        }
        // Cyberpunk Edgerunners (Phần 1 & Phần 2 — full 20 tập từ PhimAPI)
        else if (id && (id.toString().startsWith('cp-') || id.toString().startsWith('cp2-'))) {
          const isSeason2 = id.toString().startsWith('cp2-');
          const seasonNum = isSeason2 ? 2 : 1;
          const seasonMeta = CYBERPUNK_SEASONS[seasonNum];
          const epNum = parseInt(isSeason2 ? id.replace('cp2-', '') : id.replace('cp-', ''), 10) || 1;
          const epIndex = Math.max(0, epNum - 1);

          let episodesList = seasonMeta.fallbackEpisodes;
          try {
            const detailRes = await fetch(mediaProxyUrl('s1', `/phim/${seasonMeta.slug}`));
            const detailData = await detailRes.json();
            if (detailData?.movie) {
              setDynamicMovie({
                title: `Cyberpunk: Edgerunners - Phần ${seasonNum} - Tập ${epNum}`,
                originTitle: detailData.movie.origin_name || 'Cyberpunk: Edgerunners',
                year: detailData.movie.year || (seasonNum === 2 ? '2026' : '2022'),
                duration: '25 phút/tập',
                quality: detailData.movie.quality || 'FHD',
                lang: detailData.movie.lang || 'Vietsub',
                desc: detailData.movie.content
                  ? detailData.movie.content.replace(/<[^>]*>?/gm, '').trim()
                  : movie.desc,
                poster: resolvePosterUrl(detailData.movie.poster_url || detailData.movie.thumb_url) || seasonMeta.poster
              });
            }
            const serverData = detailData?.episodes?.[0]?.server_data;
            if (Array.isArray(serverData) && serverData.length > 0) {
              episodesList = serverData;
            }
          } catch (e) {
            console.error('Lỗi khi lấy Cyberpunk từ PhimAPI, dùng nguồn dự phòng:', e);
          }

          setDynamicEpisodes(episodesList);
          const safeIndex = Math.min(epIndex, episodesList.length - 1);
          setSelectedEpisodeIndex(safeIndex);
          const targetEp = episodesList[safeIndex];
          if (targetEp?.link_embed || targetEp?.link_m3u8) {
            setPlaybackSource(targetEp.link_embed || '', targetEp.link_m3u8 || '');
            return;
          }
          finalUrl = `https://vidsrc.net/embed/tv/105248/${seasonNum}/${epNum}`;
        } else if (id && id.toString().startsWith('sao-')) {
          const parts = id.toString().split('-');
          const season = parseInt(parts[1], 10) || 1;
          const epIndex = Math.max(0, (parseInt(parts[2], 10) || 1) - 1);

          let phimapiSaoSlug = 'dao-kiem-than-vuc-phan-1';
          if (season === 2) phimapiSaoSlug = 'dao-kiem-than-vuc-phan-2';
          if (season === 3) phimapiSaoSlug = 'dao-kiem-than-vuc-phan-3';

          try {
            const detailRes = await fetch(mediaProxyUrl('s1', `/phim/${phimapiSaoSlug}`));
            const detailData = await detailRes.json();
            if (detailData?.movie) {
              setDynamicMovie({
                title: `${detailData.movie.name} - Tập ${epIndex + 1}`,
                originTitle: detailData.movie.origin_name || 'Sword Art Online',
                year: detailData.movie.year || '',
                duration: detailData.movie.time || '24 phút/tập',
                quality: detailData.movie.quality || 'FHD',
                lang: detailData.movie.lang || 'Vietsub',
                desc: detailData.movie.content
                  ? detailData.movie.content.replace(/<[^>]*>?/gm, '').trim()
                  : movie.desc,
                poster: resolvePosterUrl(detailData.movie.poster_url || detailData.movie.thumb_url)
              });
            }
            const serverData = detailData?.episodes?.[0]?.server_data || [];
            setDynamicEpisodes(serverData);
            const safeIdx = Math.min(epIndex, Math.max(0, serverData.length - 1));
            setSelectedEpisodeIndex(safeIdx);
            const epData = serverData[safeIdx];
            if (epData?.link_embed || epData?.link_m3u8) {
              setPlaybackSource(epData.link_embed || '', epData.link_m3u8 || '');
              return;
            }
          } catch (e) {
            console.error("Lỗi khi lấy link SAO từ PhimAPI:", e);
          }

          // Fallback to vidsrc.net if PhimAPI fails
          finalUrl = `https://vidsrc.net/embed/tv/tt2250192/${parts[1]}/${parts[2]}`;
        } else if (id && (id.toString().includes('john-wick') || id.toString().includes('thanh-guom-diet-quy') || id.toString().includes('doraemon'))) {
          try {
            const phimRes = await fetch(mediaProxyUrl('s1', `/phim/${id}`));
            const phimData = await phimRes.json();
            const ep0 = phimData?.episodes?.[0]?.server_data?.[0];
            if (ep0?.link_embed || ep0?.link_m3u8) {
              setPlaybackSource(ep0.link_embed || '', ep0.link_m3u8 || '');
              return;
            }
          } catch { /* fallback next */ }
          try {
            const ncRes = await fetch(mediaProxyUrl('s2', `/api/film/${id}`));
            const ncData = await ncRes.json();
            const ep0 = ncData?.movie?.episodes?.[0]?.items?.[0];
            if (ep0?.embed || ep0?.m3u8) {
              setPlaybackSource(ep0.embed || '', ep0.m3u8 || '');
              return;
            }
          } catch { /* fallback next */ }
          try {
            const ophimDetailRes = await fetch(mediaProxyUrl('s3', `/v1/api/phim/${id}`));
            const ophimDetailData = await ophimDetailRes.json();
            const embedLink = ophimDetailData?.data?.item?.episodes?.[0]?.server_data?.[0]?.link_embed;
            if (embedLink) {
              setPlaybackSource(embedLink);
              return;
            }
          } catch (e) {
            console.error("Lỗi khi lấy link từ Ophim:", e);
          }
          finalUrl = `https://vidsrc.net/embed/movie/${movie?.tmdbId || ''}`;
        } else if (id && id.toString().replace(/ /g, '-').startsWith('aot-')) {
          const normalizedId = id.toString().replace(/ /g, '-');
          const parts = normalizedId.split('-');
          const season = parseInt(parts[1].substring(1), 10);
          const episode = parseInt(parts[2].substring(2), 10);

          let phimSlug = '';
          if (season === 1) phimSlug = 'dai-chien-titan-phan-1';
          else if (season === 2) phimSlug = 'dai-chien-titan-phan-2';
          else if (season === 3) phimSlug = 'dai-chien-nguoi-khong-lo-phan-3';
          else if (season === 4) phimSlug = 'dai-chien-nguoi-khong-lo-phan-4';
          else if (season === 5) phimSlug = 'dai-chien-nguoi-khong-lo-phan-5';
          else if (season === 6) phimSlug = 'dai-chien-nguoi-khong-lo-phan-6';

          if (phimSlug) {
            try {
              const pRes = await fetch(mediaProxyUrl('s1', `/phim/${phimSlug}`));
              const pData = await pRes.json();
              const serverData = pData?.episodes?.[0]?.server_data || [];
              const epData = serverData[episode - 1] || serverData[0];
              if (epData?.link_embed || epData?.link_m3u8) {
                setDynamicEpisodes(serverData);
                setSelectedEpisodeIndex(Math.min(episode - 1, Math.max(0, serverData.length - 1)));
                setPlaybackSource(epData.link_embed || '', epData.link_m3u8 || '');
                return;
              }
            } catch { /* fallback next */ }
          }

          finalUrl = `https://vidsrc.net/embed/tv/tt2560140/${season}/${episode}`;
        } else {
          // Fallback dùng vidsrc.net
          finalUrl = `https://vidsrc.net/embed/movie/${movie.tmdbId}`;
        }

        setPlaybackSource(finalUrl);
      }
    };

    fetchEmbed();
  }, [id, movie.title, movie.tmdbId, location.search]);

  // Apply resolution to a given embed URL using provider-specific params when possible
  const applyResolutionToUrl = (url, res) => {
    if (!res || res === 'Auto') return url;
    try {
      const u = new URL(url);

      // vidsrc.net embed thường không hỗ trợ đổi chất lượng qua query `quality/q`
      // nên giữ nguyên URL để tránh iframe load hoài/black screen.
      if (u.hostname.includes('vidsrc.net')) {
        return url;
      }

      const paramMap = {
        '144p': '144',
        '240p': '240',
        '360p': '360',
        '480p': '480',
        '720p': '720',
        '1080p': '1080',
        '4K': '2160'
      };
      const q = paramMap[res] || '';

      // YouTube uses `vq` values like 'hd1080', 'hd720', 'large', etc.
      if (u.hostname.includes('youtube.com') || u.hostname.includes('youtu.be')) {
        const vqMap = { '144p': 'tiny', '240p': 'small', '360p': 'medium', '480p': 'large', '720p': 'hd720', '1080p': 'hd1080', '4K': 'hd2160' };
        u.searchParams.set('vq', vqMap[res] || 'hd720');
        return u.toString();
      }

      // Common embed providers often accept `quality` or `q` parameter — try both
      if (q) {
        u.searchParams.set('quality', q);
        u.searchParams.set('q', q);
      }
      return u.toString();
    } catch {
      // If URL parsing fails, fall back to appending a query string
      if (url.includes('?')) return `${url}&quality=${res}`;
      return `${url}?quality=${res}`;
    }
  };

  // When user changes resolution, persist preference and update embedUrl / HLS level
  useEffect(() => {
    localStorage.setItem('vibio_resolution', resolution);
    if (hlsInstanceRef.current && hlsInstanceRef.current.levels?.length) {
      if (resolution === 'Auto') {
        hlsInstanceRef.current.currentLevel = -1;
      } else {
        const targetHeight = resolution === '4K' ? 2160 : parseInt(resolution, 10);
        const exactIdx = hlsInstanceRef.current.levels.findIndex((lvl) => lvl.height === targetHeight);
        if (exactIdx >= 0) {
          hlsInstanceRef.current.currentLevel = exactIdx;
        }
      }
    }
    if (!embedBaseUrl) return;
    setEmbedUrl(applyResolutionToUrl(embedBaseUrl, resolution));
  }, [resolution, embedBaseUrl]);

  // Attach HLS.js player when an .m3u8 stream URL is available
  useEffect(() => {
    const videoEl = hlsVideoRef.current;
    if (!videoEl || isChannel || !m3u8Url || hlsFailed) return;

    if (hlsInstanceRef.current) {
      hlsInstanceRef.current.destroy();
      hlsInstanceRef.current = null;
    }

    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(m3u8Url)) {
      videoEl.src = m3u8Url;
      videoEl.play().catch(() => {});
      return () => {
        videoEl.removeAttribute('src');
        videoEl.load();
      };
    }

    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true });
      hlsInstanceRef.current = hls;
      let recoveredMedia = false;

      hls.loadSource(m3u8Url);
      hls.attachMedia(videoEl);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (resolution !== 'Auto' && hls.levels?.length) {
          const targetHeight = resolution === '4K' ? 2160 : parseInt(resolution, 10);
          const idx = hls.levels.findIndex((lvl) => lvl.height === targetHeight);
          if (idx >= 0) hls.currentLevel = idx;
        }
        videoEl.play().catch(() => {});
      });

      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (!data?.fatal) return;
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR && !recoveredMedia) {
          recoveredMedia = true;
          hls.recoverMediaError();
          return;
        }
        hls.destroy();
        if (hlsInstanceRef.current === hls) {
          hlsInstanceRef.current = null;
        }
        setHlsFailed(true);
      });

      return () => {
        hls.destroy();
        if (hlsInstanceRef.current === hls) {
          hlsInstanceRef.current = null;
        }
      };
    }

    if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
      videoEl.src = m3u8Url;
      videoEl.play().catch(() => {});
      return () => {
        videoEl.removeAttribute('src');
        videoEl.load();
      };
    }

    setHlsFailed(true);
  }, [m3u8Url, hlsFailed, isChannel]);

  // Load YouTube IFrame API once
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.YT && window.YT.Player) return;
    const scriptId = 'youtube-iframe-api';
    if (document.getElementById(scriptId)) return;
    const s = document.createElement('script');
    s.id = scriptId;
    s.src = 'https://www.youtube.com/iframe_api';
    document.body.appendChild(s);
  }, []);

  // Initialize or update YT player when modal opens with a playlist modalUrl
  useEffect(() => {
    const isYouTubePlaylist = modalUrl && modalUrl.includes('youtube') && modalUrl.includes('list=');
    if (!showEmbedModal || !isYouTubePlaylist) return;

    const initPlayer = () => {
      try {
        const urlObj = new URL(modalUrl);
        const listId = urlObj.searchParams.get('list');
        const indexParam = urlObj.searchParams.get('index');
        const startIndex = indexParam ? Math.max(0, parseInt(indexParam, 10)) : 0;

        // Ensure container exists
        if (!ytPlayerRef.current) return;

        // Destroy existing player
        if (ytPlayerInstanceRef.current && ytPlayerInstanceRef.current.destroy) {
          ytPlayerInstanceRef.current.destroy();
          ytPlayerInstanceRef.current = null;
        }

        ytPlayerInstanceRef.current = new window.YT.Player(ytPlayerRef.current, {
          height: '480',
          width: '854',
          playerVars: {
            listType: 'playlist',
            list: listId,
            autoplay: 1,
            rel: 0,
            origin: window.location.origin
          },
          events: {
            onReady: (e) => {
              try { e.target.playVideo(); } catch { /* ignore */ }
              try { e.target.playVideoAt(startIndex); } catch { /* ignore */ }
            }
          }
        });
      } catch (err) {
        console.error('YT init error', err);
      }
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      // If API not ready yet, poll until available
      const t = setInterval(() => {
        if (window.YT && window.YT.Player) {
          clearInterval(t);
          initPlayer();
        }
      }, 200);
      return () => clearInterval(t);
    }

    return () => {
      if (ytPlayerInstanceRef.current && ytPlayerInstanceRef.current.destroy) {
        ytPlayerInstanceRef.current.destroy();
        ytPlayerInstanceRef.current = null;
      }
    };
  }, [showEmbedModal, modalUrl]);

  const displayMovie = dynamicMovie || movie;

  useEffect(() => {
    if (displayMovie?.title) {
      document.title = `${displayMovie.title} — VIBIO`;
    }
    return () => {
      document.title = 'VIBIO — Thế giới điện ảnh trực tuyến';
    };
  }, [displayMovie?.title]);

  // Helper to format seconds into mm:ss or hh:mm:ss
  const formatTime = (secs) => {
    if (!secs || isNaN(secs) || secs === Infinity) return '00:00';
    const s = Math.floor(secs);
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const seconds = s % 60;
    if (hrs > 0) return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    return `${String(mins).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const handleBack = () => {
    if (location.state?.returnTo) {
      navigate(location.state.returnTo);
      return;
    }
    try {
      const rawReturn = sessionStorage.getItem('vibio_watch_return');
      if (rawReturn) {
        const parsed = JSON.parse(rawReturn);
        if (parsed?.returnTo && String(parsed.id) === String(id)) {
          navigate(parsed.returnTo);
          return;
        }
      }
    } catch { /* ignore */ }
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate('/home');
  };

  const toggleAutoNext = () => {
    setAutoNextEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('vibio_auto_next', String(next));
      if (!next) setPendingNext(null);
      return next;
    });
  };

  const getNextAction = () => {
    if (!isChannel && dynamicEpisodes.length > 0 && selectedEpisodeIndex + 1 < dynamicEpisodes.length) {
      const nextIdx = selectedEpisodeIndex + 1;
      const nextEp = dynamicEpisodes[nextIdx];
      return {
        type: 'episode',
        nextIndex: nextIdx,
        ep: nextEp,
        title: `${displayMovie?.title?.replace(/\s*-\s*Tập\s*\d+.*$/i, '') || 'Phim bộ'} — ${nextEp?.name || `Tập ${nextIdx + 1}`}`,
        subtitle: 'Tập tiếp theo',
        poster: displayMovie?.poster || ''
      };
    }

    if (isCyberpunkRoute && currentCyberpunkSeason === 1) {
      return {
        type: 'route',
        to: '/watch/cp2-1',
        title: `Cyberpunk: Edgerunners — ${CYBERPUNK_SEASONS[2].label}`,
        subtitle: 'Phần tiếp theo',
        poster: CYBERPUNK_SEASONS[2].poster
      };
    }
    if (isInvincibleRoute) {
      const idx = INVINCIBLE_SEASONS.findIndex((s) => s.id === String(id));
      if (idx >= 0 && idx + 1 < INVINCIBLE_SEASONS.length) {
        const nextSeason = INVINCIBLE_SEASONS[idx + 1];
        return {
          type: 'route',
          to: `/watch/${nextSeason.id}`,
          title: `Invincible: Bất Khả Chiến Bại — ${nextSeason.label}`,
          subtitle: 'Phần tiếp theo',
          poster: displayMovie?.poster || ''
        };
      }
    }
    if (isKaitoRoute) {
      const idx = KAITO_SEASONS.findIndex((s) => s.id === String(id));
      if (idx >= 0 && idx + 1 < KAITO_SEASONS.length) {
        const nextSeason = KAITO_SEASONS[idx + 1];
        return {
          type: 'route',
          to: `/watch/${nextSeason.id}`,
          title: nextSeason.label,
          subtitle: 'Phần tiếp theo',
          poster: displayMovie?.poster || ''
        };
      }
    }
    if (isSaoRoute) {
      const idx = SAO_SEASONS.findIndex((s) => s.id === currentSaoRouteId);
      if (idx >= 0 && idx + 1 < SAO_SEASONS.length) {
        const nextSeason = SAO_SEASONS[idx + 1];
        return {
          type: 'route',
          to: `/watch/${nextSeason.id}`,
          title: `Sword Art Online — ${nextSeason.label}`,
          subtitle: 'Phần tiếp theo',
          poster: displayMovie?.poster || ''
        };
      }
    }
    if (isShaunRoute) {
      const idx = SHAUN_SEASON_NAV.findIndex((s) => s.id === String(id));
      if (idx >= 0 && idx + 1 < SHAUN_SEASON_NAV.length) {
        const nextSeason = SHAUN_SEASON_NAV[idx + 1];
        return {
          type: 'route',
          to: `/watch/${nextSeason.id}`,
          title: `Shaun the Sheep — ${nextSeason.label}`,
          subtitle: 'Phần tiếp theo',
          poster: displayMovie?.poster || ''
        };
      }
    }

    const numericId = Number(id);
    if (!Number.isNaN(numericId) && numericId >= 8 && numericId < 107 && String(id) === String(numericId)) {
      const nextId = numericId + 1;
      const nextEpNum = nextId - 7;
      return {
        type: 'route',
        to: `/watch/${nextId}`,
        title: `Thám Tử Lừng Danh Conan - Tập ${nextEpNum}`,
        subtitle: 'Tập tiếp theo',
        poster: displayMovie?.poster || ''
      };
    }

    if (id && id.toString().replace(/ /g, '-').startsWith('aot-')) {
      const parts = id.toString().replace(/ /g, '-').split('-');
      const sNum = parseInt(parts[1]?.substring(1), 10);
      const eNum = parseInt(parts[2]?.substring(2), 10);
      const seasonObj = attackOnTitanData.seasons.find((s) => s.season_number === sNum);
      if (seasonObj) {
        const nextEp = seasonObj.episodes.find((ep) => ep.episode_number === eNum + 1);
        if (nextEp) {
          return {
            type: 'route',
            to: `/watch/aot-s${sNum}-ep${eNum + 1}`,
            title: `Attack on Titan - Phần ${sNum} Tập ${eNum + 1}`,
            subtitle: 'Tập tiếp theo',
            poster: getAotPoster(sNum, eNum + 1)
          };
        }
        const nextSeasonObj = attackOnTitanData.seasons.find((s) => s.season_number === sNum + 1);
        if (nextSeasonObj?.episodes?.[0]) {
          return {
            type: 'route',
            to: `/watch/aot-s${sNum + 1}-ep1`,
            title: `Attack on Titan - Phần ${sNum + 1} Tập 1`,
            subtitle: 'Phần tiếp theo',
            poster: getAotPoster(sNum + 1, 1)
          };
        }
      }
    }

    if (isChannel && channelPrograms.length > 1) {
      const curIdx = channelPrograms.findIndex((p) => p.id === selectedProgram?.id);
      const nextIdx = curIdx >= 0 ? (curIdx + 1) % channelPrograms.length : 0;
      const nextProg = channelPrograms[nextIdx];
      if (nextProg) {
        return {
          type: 'channel-program',
          program: nextProg,
          title: nextProg.title,
          subtitle: 'Chương trình tiếp theo',
          poster: nextProg.poster || ''
        };
      }
    }

    let pool = [];
    if (Array.isArray(location.state?.playlist) && location.state.playlist.length > 1) {
      pool = location.state.playlist;
    } else {
      try {
        const rawPool = sessionStorage.getItem('vibio_active_playlist');
        if (rawPool) {
          const parsedPool = JSON.parse(rawPool);
          if (Array.isArray(parsedPool) && parsedPool.length > 1) {
            pool = parsedPool;
          }
        }
      } catch { /* ignore */ }
    }

    const combinedPool = [...pool, ...CURATED_MOVIES].filter(
      (m) => m && m.id && !String(m.id).startsWith('ongtrum-')
    );
    if (combinedPool.length > 0) {
      const curIdx = combinedPool.findIndex((m) => String(m.id) === String(id));
      let candidate = null;
      if (curIdx >= 0) {
        for (let offset = 1; offset < combinedPool.length; offset++) {
          const item = combinedPool[(curIdx + offset) % combinedPool.length];
          if (String(item.id) !== String(id)) {
            candidate = item;
            break;
          }
        }
      } else {
        candidate = combinedPool.find((m) => String(m.id) !== String(id)) || combinedPool[0];
      }
      if (candidate) {
        return {
          type: 'movie',
          movie: candidate,
          to: candidate.to || `/watch/${candidate.id}`,
          title: candidate.title || 'Phim tiếp theo',
          subtitle: 'Phim tiếp theo',
          poster: candidate.image || ''
        };
      }
    }

    return null;
  };

  const nextAction = getNextAction();

  const executeNextAction = (action) => {
    if (!action) return;
    setPendingNext(null);
    if (action.type === 'episode') {
      if (id && (id.toString().startsWith('cp-') || id.toString().startsWith('cp2-'))) {
        navigate(`/watch/${currentCyberpunkSeason === 2 ? 'cp2' : 'cp'}-${action.nextIndex + 1}`, {
          replace: true,
          state: location.state
        });
        return;
      }
      setSelectedEpisodeIndex(action.nextIndex);
      if (id && SHAUN_SEASONS_DATA[String(id)] && action.ep) {
        const shaunSeason = SHAUN_SEASONS_DATA[String(id)];
        setDynamicMovie((prev) => (prev ? { ...prev, title: `${shaunSeason.title} — ${action.ep.name}` } : prev));
      }
      if (action.ep?.link_embed || action.ep?.link_m3u8) {
        setPlaybackSource(action.ep.link_embed || '', action.ep.link_m3u8 || '');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (action.type === 'route') {
      navigate(action.to, { replace: true, state: location.state });
      return;
    }
    if (action.type === 'movie') {
      navigate(action.to, {
        replace: true,
        state: { ...location.state, movie: action.movie }
      });
      return;
    }
    if (action.type === 'channel-program' && action.program) {
      setSelectedProgram(action.program);
      const q = resolution && resolution !== 'Auto' ? `&quality=${resolution}` : '';
      const nextSrc = action.program.filePrimary || action.program.fallback || '';
      setChannelStream(nextSrc + q);
      setChannelEmbedUrl('');
    }
  };

  const handlePlaybackEnded = () => {
    if (!autoNextEnabled) return;
    const action = getNextAction();
    if (!action) return;
    setPendingNext({ action, countdown: 5 });
  };

  useEffect(() => {
    if (!pendingNext) return;
    if (pendingNext.countdown <= 0) {
      executeNextAction(pendingNext.action);
      return;
    }
    const timer = setTimeout(() => {
      setPendingNext((prev) => (prev ? { ...prev, countdown: prev.countdown - 1 } : null));
    }, 1000);
    return () => clearTimeout(timer);
  }, [pendingNext]);

  return (
    <div className="watch-page-container">
      {/* Nút quay lại */}
      <div className="watch-header-overlay">
        <button className="back-button" onClick={handleBack}>
          <ArrowLeft size={28} />
        </button>

        <div className="server-switcher">
          <button
            type="button"
            className={`server-btn auto-next-toggle ${autoNextEnabled ? 'active' : ''}`}
            onClick={toggleAutoNext}
            title="Tự động phát tập tiếp theo hoặc phim khác khi kết thúc"
          >
            Tự động chuyển: {autoNextEnabled ? 'Bật' : 'Tắt'}
          </button>

          {nextAction && (
            <button
              type="button"
              className="server-btn next-action-btn"
              onClick={() => executeNextAction(nextAction)}
              title={`Chuyển ngay tới: ${nextAction.title}`}
            >
              <SkipForward size={15} />
              <span>{nextAction.subtitle === 'Phim tiếp theo' ? 'Phim tiếp theo' : 'Tập tiếp theo'}</span>
            </button>
          )}

          <div className="resolution-selector">
            <label htmlFor="resolution-select">Độ phân giải:</label>
            <select
              id="resolution-select"
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
              aria-label="Chọn độ phân giải video"
            >
              {RESOLUTIONS.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Video Phim */}
      <div className="video-player-wrapper">
        {isChannel ? (
          <div style={{ position: 'relative' }}>
            {selectedProgram && selectedProgram.embed && String(selectedProgram.embed).includes('videoseries') && !channelEmbedUrl && !channelPlayRequested ? (
              // Show poster + play overlay for playlist embeds (require user action)
              <div className="playlist-poster" style={{ width: '100%', height: '100%', background: '#000', position: 'relative' }}>
                <img src={selectedProgram.poster || ''} alt={selectedProgram.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <button
                  className="playlist-play-btn"
                  onClick={async (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    // If it's Ông Trùm, we fetch directly from Ophim to bypass YouTube issues
                    if (selectedProgram.id && selectedProgram.id.startsWith('ongtrum-')) {
                      const epNum = parseInt(selectedProgram.id.split('-')[1]);
                      const epIndex = epNum - 1;
                      try {
                        const ophimRes = await fetch(mediaProxyUrl('s3', '/v1/api/phim/ong-trum'));
                        const ophimData = await ophimRes.json();
                        const embedLink = ophimData?.data?.item?.episodes?.[0]?.server_data?.[epIndex]?.link_embed;
                        if (embedLink) {
                          setChannelEmbedUrl(embedLink);
                          setChannelPlayRequested(true);
                          setChannelStream('');
                          return; // Exit here, use Ophim
                        }
                      } catch (err) {
                        console.error("Lỗi lấy link Ông Trùm từ Ophim:", err);
                      }
                    }

                    try {
                      const u = new URL(selectedProgram.embed);
                      const listId = u.searchParams.get('list');
                      let embedUrl = selectedProgram.embed;
                      if (listId) {
                        const nue = new URL('https://www.youtube.com/embed/videoseries');
                        nue.searchParams.set('list', listId);
                        nue.searchParams.set('autoplay', '1');
                        nue.searchParams.set('rel', '0');
                        nue.searchParams.set('origin', window.location.origin);

                        // Set playlist index based on episode number
                        if (selectedProgram.id && selectedProgram.id.startsWith('ongtrum-')) {
                          const epNum = parseInt(selectedProgram.id.split('-')[1]);
                          if (!isNaN(epNum)) {
                            nue.searchParams.set('index', epNum);
                          }
                        }

                        embedUrl = nue.toString();
                      } else {
                        if (!u.searchParams.has('origin')) u.searchParams.set('origin', window.location.origin);
                        u.searchParams.set('rel', '0');
                        u.searchParams.set('autoplay', '1');
                        embedUrl = u.toString();
                      }
                      setChannelEmbedUrl(embedUrl);
                      setChannelPlayRequested(true);
                      setChannelStream('');
                      // Do NOT show modal to prevent double audio playback
                      // setModalUrl(embedUrl);
                      // setShowEmbedModal(true);
                    } catch {
                      const fallback = selectedProgram.embed + (selectedProgram.embed.includes('?') ? '&' : '?') + `origin=${encodeURIComponent(window.location.origin)}&rel=0&autoplay=1`;
                      setChannelEmbedUrl(fallback);
                      setChannelPlayRequested(true);
                      setChannelStream('');
                    }
                  }}
                  style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', zIndex: 3, border: 'none', background: 'rgba(0,0,0,0.6)', color: '#fff', padding: '12px 18px', borderRadius: 8, cursor: 'pointer' }}
                >
                  ▶ Phát
                </button>
              </div>
            ) : channelEmbedUrl ? (
              <iframe
                className="main-video-player"
                src={channelEmbedUrl}
                width="100%"
                height="100%"
                frameBorder="0"
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture; clipboard-write; web-share"
                title={selectedProgram?.title || movie.title}
                style={{ border: 'none' }}
              />
            ) : channelStream ? (
              <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                <video
                  ref={videoRef}
                  key={channelStream}
                  className="main-video-player"
                  src={channelStream}
                  poster={selectedProgram?.poster || ''}
                  controls
                  autoPlay
                  playsInline
                  onTimeUpdate={(e) => setVideoTime(e.target.currentTime || 0)}
                  onLoadedMetadata={(e) => setVideoDuration(e.target.duration || 0)}
                  onEnded={handlePlaybackEnded}
                  style={{ width: '100%', height: '100%', background: '#181515' }}
                />

                {/* Progress bar overlay for HTML5 video */}
                <div className="video-progress" onClick={(e) => {
                  try {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const pct = Math.max(0, Math.min(1, x / rect.width));
                    if (videoRef.current && typeof videoRef.current.currentTime === 'number') {
                      videoRef.current.currentTime = pct * (videoDuration || 0);
                      setVideoTime(pct * (videoDuration || 0));
                    }
                  } catch { /* ignore */ }
                }}>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${(videoDuration ? (videoTime / videoDuration) * 100 : 0)}%` }} />
                  </div>
                  <div className="progress-time">{formatTime(videoTime)} / {formatTime(videoDuration)}</div>
                </div>
              </div>
            ) : (
              <div style={{ width: '100%', height: '100%', background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
                <div style={{ color: '#fff', fontSize: 18, textAlign: 'center' }}>
                  <div style={{ marginBottom: 12, fontSize: 32, animation: 'spin 1s linear infinite' }}>⏳</div>
                  Đang tải video...
                </div>
              </div>
            )}
            {/* Debug / fallback UI: show current iframe src and open in new tab */}
            {channelEmbedUrl && (
              null
            )}
            {selectedProgram && (
          <div style={{ position: 'absolute', left: 24, bottom: 24, background: 'rgba(0,0,0,0.6)', color: '#fff', padding: '8px 12px', borderRadius: 6, pointerEvents: 'none' }}>
                {selectedProgram.title}
              </div>
            )}
            {/* Embed modal (fallback) */}
            {showEmbedModal && (
              <div className="embed-modal-backdrop" onClick={() => setShowEmbedModal(false)}>
                <div className="embed-modal-content" onClick={(e) => e.stopPropagation()}>
                  <button className="embed-modal-close" onClick={() => setShowEmbedModal(false)}>✕</button>
                  {modalUrl && modalUrl.includes('youtube') && modalUrl.includes('list=') ? (
                    <div style={{ width: '100%', height: '100%' }}>
                      <div ref={ytPlayerRef} style={{ width: '100%', height: '100%' }} />
                    </div>
                  ) : (
                    <iframe
                      className="embed-modal-iframe"
                      src={modalUrl}
                      frameBorder="0"
                      allow="autoplay; encrypted-media; fullscreen; picture-in-picture; clipboard-write; web-share"
                      allowFullScreen
                      title="Embed Player"
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        ) : embedUrl === 'NOT_FOUND' ? (
          <div style={{ width: '100%', height: '100%', background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', padding: '2rem', textAlign: 'center' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎥</div>
            <h2 style={{ color: '#fff', fontSize: '1.5rem', marginBottom: '0.5rem' }}>Phim đang chiếu rạp hoặc chưa có bản quyền online</h2>
            <p style={{ color: '#aaa', maxWidth: '400px' }}>Rất tiếc, bộ phim <strong>{displayMovie?.title}</strong> hiện chưa có bản phát hành trực tuyến. Vui lòng quay lại sau hoặc chọn một bộ phim khác.</p>
          </div>
        ) : m3u8Url && !hlsFailed ? (
          <video
            ref={hlsVideoRef}
            key={m3u8Url}
            className="main-video-player"
            poster={displayMovie?.poster || ''}
            controls
            autoPlay
            playsInline
            onEnded={handlePlaybackEnded}
            style={{ background: '#000' }}
          />
        ) : embedUrl ? (
          <iframe
            key={embedUrl}
            className="main-video-player"
            src={embedUrl}
            width="100%"
            height="100%"
            frameBorder="0"
            scrolling="no"
            allow="autoplay *; encrypted-media *; fullscreen *; picture-in-picture *; web-share *; clipboard-write *"
            allowFullScreen
            title={displayMovie?.title || 'Video'}
            style={{ border: 'none' }}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ color: '#fff', fontSize: 18, textAlign: 'center' }}>
              <div style={{ marginBottom: 12, fontSize: 32 }}>⏳</div>
              Đang tải trình phát video...
            </div>
          </div>
        )}

        {pendingNext && (
          <div className="auto-next-overlay" role="dialog" aria-label="Tự động phát tiếp theo">
            {pendingNext.action.poster && (
              <img
                src={pendingNext.action.poster}
                alt={pendingNext.action.title}
                className="auto-next-poster"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            )}
            <div className="auto-next-info">
              <span className="auto-next-kicker">
                {pendingNext.action.subtitle} • Tự phát sau {pendingNext.countdown}s
              </span>
              <h4>{pendingNext.action.title}</h4>
              <div className="auto-next-actions">
                <button
                  type="button"
                  className="auto-next-play"
                  onClick={() => executeNextAction(pendingNext.action)}
                >
                  <SkipForward size={16} /> Phát ngay
                </button>
                <button
                  type="button"
                  className="auto-next-cancel"
                  onClick={() => setPendingNext(null)}
                >
                  Hủy
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Chọn phần & chọn tập cho phim bộ */}
      {!isChannel && (isCyberpunkRoute || isInvincibleRoute || isKaitoRoute || isSaoRoute || isShaunRoute || dynamicEpisodes.length > 1) && (
        <div className="channel-program-list">
          {isCyberpunkRoute && (
            <div style={{ marginBottom: '1rem' }}>
              <h3 style={{ marginBottom: '0.6rem' }}>Chọn phần (Cyberpunk: Edgerunners)</h3>
              <div className="program-buttons">
                {[1, 2].map((sNum) => (
                  <button
                    key={`cp-season-${sNum}`}
                    className={`program-btn ${currentCyberpunkSeason === sNum ? 'active' : ''}`}
                    onClick={() => navigate(`/watch/${sNum === 2 ? 'cp2-1' : 'cp-1'}`, { replace: true, state: location.state })}
                  >
                    {CYBERPUNK_SEASONS[sNum].label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {isInvincibleRoute && (
            <div style={{ marginBottom: '1rem' }}>
              <h3 style={{ marginBottom: '0.6rem' }}>Chọn phần (Invincible: Bất Khả Chiến Bại)</h3>
              <div className="program-buttons">
                {INVINCIBLE_SEASONS.map((season) => (
                  <button
                    key={season.id}
                    className={`program-btn ${String(id) === season.id ? 'active' : ''}`}
                    onClick={() => navigate(`/watch/${season.id}`, { replace: true, state: location.state })}
                  >
                    {season.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {isKaitoRoute && (
            <div style={{ marginBottom: '1rem' }}>
              <h3 style={{ marginBottom: '0.6rem' }}>Chọn phần (Kaito Kid)</h3>
              <div className="program-buttons">
                {KAITO_SEASONS.map((season) => (
                  <button
                    key={season.id}
                    className={`program-btn ${String(id) === season.id ? 'active' : ''}`}
                    onClick={() => navigate(`/watch/${season.id}`, { replace: true, state: location.state })}
                  >
                    {season.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {isSaoRoute && (
            <div style={{ marginBottom: '1rem' }}>
              <h3 style={{ marginBottom: '0.6rem' }}>Chọn phần (Sword Art Online)</h3>
              <div className="program-buttons">
                {SAO_SEASONS.map((season) => (
                  <button
                    key={season.id}
                    className={`program-btn ${currentSaoRouteId === season.id ? 'active' : ''}`}
                    onClick={() => navigate(`/watch/${season.id}`, { replace: true, state: location.state })}
                  >
                    {season.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {isShaunRoute && (
            <div style={{ marginBottom: '1rem' }}>
              <h3 style={{ marginBottom: '0.6rem' }}>Chọn phần (Shaun the Sheep — Chú Cừu Thông Minh)</h3>
              <div className="program-buttons">
                {SHAUN_SEASON_NAV.map((season) => (
                  <button
                    key={season.id}
                    className={`program-btn ${String(id) === season.id ? 'active' : ''}`}
                    onClick={() => navigate(`/watch/${season.id}`, { replace: true, state: location.state })}
                  >
                    {season.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {dynamicEpisodes.length > 0 && (
            <>
              <h3>Danh sách tập ({dynamicEpisodes.length} tập)</h3>
              <div className="program-buttons">
                {dynamicEpisodes.map((ep, idx) => (
                  <button
                    key={ep.slug || ep.name || idx}
                    className={`program-btn ${selectedEpisodeIndex === idx ? 'active' : ''}`}
                    onClick={() => {
                      if (id && (id.toString().startsWith('cp-') || id.toString().startsWith('cp2-'))) {
                        navigate(`/watch/${currentCyberpunkSeason === 2 ? 'cp2' : 'cp'}-${idx + 1}`, {
                          replace: true,
                          state: location.state
                        });
                        return;
                      }
                      setSelectedEpisodeIndex(idx);
                      if (id && SHAUN_SEASONS_DATA[String(id)]) {
                        const shaunSeason = SHAUN_SEASONS_DATA[String(id)];
                        setDynamicMovie((prev) => (prev ? { ...prev, title: `${shaunSeason.title} — ${ep.name}` } : prev));
                      }
                      if (ep.link_embed || ep.link_m3u8) {
                        setPlaybackSource(ep.link_embed || '', ep.link_m3u8 || '');
                      }
                    }}
                  >
                    {ep.name || `Tập ${idx + 1}`}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* debug removed */}

      {/* Nếu đang xem kênh, hiển thị danh sách chương trình để chọn */}
      {isChannel && channelPrograms && channelPrograms.length > 0 && (
        <div className="channel-program-list">
          <h3>Chương trình phát sóng</h3>
          <div className="program-meta">
            <div className="program-current">
              <strong>{selectedProgram?.title}</strong>
            </div>
          </div>
          <div className="program-buttons">
            {channelPrograms.map(p => (
              <button
                key={p.id}
                className={`program-btn ${selectedProgram?.id === p.id ? 'active' : ''}`}
                onClick={async () => {
                  setSelectedProgram(p);
                  const q = (resolution && resolution !== 'Auto') ? `&quality=${resolution}` : '';
                  // Try to HEAD the primary file; if exists use it, otherwise fallback
                  try {
                    // If program provides an embed URL, prefer that
                    if (p.embed) {
                      // If this is a YouTube playlist, select it but require user to click Play
                      if (String(p.embed).includes('videoseries')) {
                        // Build a nocookie embed that starts at this episode index and open modal
                        try {
                          const fu = new URL(p.embed);
                          const listId = fu.searchParams.get('list');
                          const nue = new URL('https://www.youtube-nocookie.com/embed/videoseries');
                          nue.searchParams.set('list', listId);
                          nue.searchParams.set('autoplay', '1');
                          nue.searchParams.set('rel', '0');
                          nue.searchParams.set('origin', window.location.origin);
                          const epMatch = String(p.id).match(/(\d+)$/);
                          const idx = epMatch ? Math.max(0, parseInt(epMatch[1], 10) - 1) : 0;
                          nue.searchParams.set('index', String(idx));
                          const embedStart = nue.toString();
                          setSelectedProgram(p);
                          setChannelEmbedUrl(embedStart);
                          setChannelStream('');
                          setChannelPlayRequested(true);
                          setModalUrl(embedStart);
                          setShowEmbedModal(true);
                          return;
                        } catch {
                          setSelectedProgram(p);
                          setChannelEmbedUrl('');
                          setChannelStream('');
                          setChannelPlayRequested(false);
                          return;
                        }
                      }
                      try {
                        const ue = new URL(p.embed);
                        if (!ue.searchParams.has('origin')) ue.searchParams.set('origin', window.location.origin);
                        ue.searchParams.set('rel', '0');
                        setChannelEmbedUrl(ue.toString());
                      } catch {
                        setChannelEmbedUrl(p.embed);
                      }
                      setChannelStream('');
                      return;
                    }
                    const headRes = await fetch(p.filePrimary, { method: 'HEAD' });
                    if (headRes.ok) {
                      setChannelStream(p.filePrimary + q);
                      setChannelEmbedUrl('');
                    } else {
                      setChannelStream(p.fallback + q);
                      setChannelEmbedUrl('');
                    }
                  } catch {
                    setChannelStream(p.fallback + q);
                    setChannelEmbedUrl('');
                  }
                }}
              >
                {p.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Thông tin phim */}
      <div className="watch-movie-info" id="details">
        {displayMovie.poster && (
          <img
            className="watch-poster"
            src={displayMovie.poster}
            alt={`${displayMovie.title} poster`}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        )}
        <div className="watch-movie-details">
          {/* Tên phim */}
          <h1 className="watch-title">{displayMovie.title}</h1>
          {displayMovie.originTitle && displayMovie.originTitle !== displayMovie.title && (
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1.05rem', marginTop: '-0.5rem', marginBottom: '1rem' }}>
              {displayMovie.originTitle}
            </p>
          )}

          {/* Thông tin thêm của phim */}
          <div className="watch-meta">
            <span className="match-score">98% Độ phù hợp</span>
            {displayMovie.year && <span className="year">{displayMovie.year}</span>}
            <span className="age-rating">T18</span>
            {displayMovie.duration && <span className="duration">{displayMovie.duration}</span>}
            <span className="quality-badge">{displayMovie.quality || 'HD'}</span>
            {displayMovie.lang && <span className="quality-badge">{displayMovie.lang}</span>}
          </div>
          <div className="resolution-note">Lưu ý: một số nguồn embed có thể không hỗ trợ thay đổi độ phân giải.</div>

          {/* Nút chức năng của trang web (tùy chỉnh sau này) */}
          <div className="watch-actions-row">
            <button className="action-btn"><Plus size={24} /><span>Danh sách của tôi</span></button>
            <button className="action-btn"><ThumbsUp size={24} /><span>Đánh giá</span></button>
            <button className="action-btn"><Share2 size={24} /><span>Chia sẻ</span></button>
          </div>

          {/* Mô tả phim */}
          <p className="watch-description">{displayMovie.desc}</p>
        </div>
      </div>
    </div>
  );
};

export default WatchPage;
