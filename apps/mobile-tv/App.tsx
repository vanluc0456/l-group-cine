import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Linking,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import type { MediaItemDTO, StreamSourceDTO, UserDTO } from '@cineflow/shared-types';
import { mobileApi } from './src/api';
import { FocusableCard } from './src/components/FocusableCard';
import { NativePlayer } from './src/components/NativePlayer';
import { QrTvLoginModal } from './src/components/QrTvLoginModal';

type TvTabKey =
  | 'search'
  | 'home'
  | 'single'
  | 'series'
  | 'hoathinh'
  | 'subteam'
  | 'livetv'
  | 'genres'
  | 'countries'
  | 'settings';

const CURRENT_APP_VERSION = '1.2.0';

const SIDEBAR_ITEMS: Array<{ key: TvTabKey; icon: string; label: string }> = [
  { key: 'search', icon: '⌕', label: 'Tìm kiếm' },
  { key: 'home', icon: '⌂', label: 'Trang chủ' },
  { key: 'single', icon: '▶', label: 'Phim Lẻ' },
  { key: 'series', icon: '▤', label: 'Phim Bộ' },
  { key: 'hoathinh', icon: '★', label: 'Hoạt Hình' },
  { key: 'subteam', icon: '✦', label: 'Subteam' },
  { key: 'livetv', icon: '📺', label: 'Truyền hình' },
  { key: 'genres', icon: '⊞', label: 'Thể loại' },
  { key: 'countries', icon: '🌐', label: 'Quốc gia' },
  { key: 'settings', icon: '⚙', label: 'Cài đặt' },
];

export default function App() {
  const { width: winWidth } = useWindowDimensions();
  const isCompact = winWidth < 700;
  const isLargeTv = winWidth >= 1600;
  const isMediumTv = winWidth >= 1100 && winWidth < 1600;
  const gridCols = isLargeTv ? 5 : isMediumTv ? 4 : winWidth >= 700 ? 3 : 2;
  const sidebarWidth = isLargeTv ? 268 : isMediumTv ? 235 : winWidth >= 700 ? 190 : 136;
  const heroHeight = isLargeTv ? 380 : isMediumTv ? 310 : winWidth >= 700 ? 250 : 195;
  const gridCardWidth = Math.max(120, Math.floor((winWidth - sidebarWidth - 36 - (gridCols - 1) * 12) / gridCols));

  const [user, setUser] = useState<UserDTO | null>(null);
  const [activeTab, setActiveTab] = useState<TvTabKey>('home');
  const [focusedNav, setFocusedNav] = useState<string | null>(null);
  const [homeData, setHomeData] = useState<{
    featured: MediaItemDTO[];
    vsmov: MediaItemDTO[];
    movies: MediaItemDTO[];
    series: MediaItemDTO[];
    anime: MediaItemDTO[];
    vsmovSubteam: MediaItemDTO[];
    ultraHd: MediaItemDTO[];
    vietnam: MediaItemDTO[];
  }>({
    featured: [],
    vsmov: [],
    movies: [],
    series: [],
    anime: [],
    vsmovSubteam: [],
    ultraHd: [],
    vietnam: [],
  });

  const [genres, setGenres] = useState<Array<{ name: string; slug: string }>>([]);
  const [countries, setCountries] = useState<Array<{ name: string; slug: string }>>([]);
  const [selectedGenreSlug, setSelectedGenreSlug] = useState<string>('hanh-dong');
  const [selectedCountrySlug, setSelectedCountrySlug] = useState<string>('viet-nam');
  const [sortOrder, setSortOrder] = useState<'updated' | 'year_desc' | 'rating_desc'>('updated');
  const [autoUpdate, setAutoUpdate] = useState(true);
  const [lowRamMode, setLowRamMode] = useState(false);
  const [updateMsg, setUpdateMsg] = useState<string | null>(null);
  const [updateDownloadUrl, setUpdateDownloadUrl] = useState<string | null>(null);
  const [availableUpdate, setAvailableUpdate] = useState<{
    version: string;
    changelog: string[];
    downloadUrl: string;
  } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [tabItems, setTabItems] = useState<MediaItemDTO[]>([]);
  const [tabPage, setTabPage] = useState(1);
  const [tabTotalPages, setTabTotalPages] = useState(1);
  const [loadingTab, setLoadingTab] = useState(false);
  const [loadingMoreTab, setLoadingMoreTab] = useState(false);
  const gridRef = useRef<FlatList<MediaItemDTO> | null>(null);

  const [selectedMedia, setSelectedMedia] = useState<MediaItemDTO | null>(null);
  const [selectedSource, setSelectedSource] = useState<StreamSourceDTO | null>(null);
  const [qrVisible, setQrVisible] = useState(false);

  useEffect(() => {
    mobileApi
      .getHome()
      .then((res) => {
        setHomeData({
          featured: res.featured ?? [],
          vsmov: res.vsmov ?? [],
          movies: res.movies ?? [],
          series: res.series ?? [],
          anime: res.anime ?? [],
          vsmovSubteam: res.vsmovSubteam ?? [],
          ultraHd: res.ultraHd ?? [],
          vietnam: res.vietnam ?? [],
        });
        if (res.vsmovMenus?.genres?.length) {
          setGenres(res.vsmovMenus.genres);
          setSelectedGenreSlug(res.vsmovMenus.genres[0].slug);
        }
        if (res.vsmovMenus?.countries?.length) {
          setCountries(res.vsmovMenus.countries);
          const vn = res.vsmovMenus.countries.find((c) => c.slug === 'viet-nam');
          setSelectedCountrySlug(vn ? vn.slug : res.vsmovMenus.countries[0].slug);
        }
      })
      .catch(() => {});

    AsyncStorage.getItem('lcine_auto_update')
      .then((val) => {
        const enabled = val === null ? true : val === 'true';
        setAutoUpdate(enabled);
        if (enabled) {
          mobileApi
            .getAppVersion()
            .then((info) => {
              if (info.version !== CURRENT_APP_VERSION && info.downloadUrl) {
                setAvailableUpdate({
                  version: info.version,
                  changelog: info.changelog ?? [],
                  downloadUrl: info.downloadUrl,
                });
              }
            })
            .catch(() => {});
        }
      })
      .catch(() => {});

    AsyncStorage.getItem('lcine_low_ram_mode')
      .then((val) => {
        if (val !== null) setLowRamMode(val === 'true');
      })
      .catch(() => {});

    mobileApi
      .me()
      .then(setUser)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (activeTab === 'home' || activeTab === 'settings') return;
    if (activeTab === 'search' && !searchQuery.trim()) {
      setTabItems([]);
      return;
    }

    if (tabPage === 1) {
      setLoadingTab(true);
    } else {
      setLoadingMoreTab(true);
    }

    const applyTabResults = (items: MediaItemDTO[], pages: number) => {
      setTabTotalPages(pages);
      if (tabPage === 1) {
        setTabItems(items);
      } else {
        setTabItems((prev) => {
          const seen = new Set(prev.map((m) => m.id));
          return [...prev, ...items.filter((m) => !seen.has(m.id))];
        });
      }
    };

    if (activeTab === 'livetv') {
      mobileApi
        .searchCatalog({ genre: 'Truyền hình trực tuyến', page: tabPage, limit: 48 })
        .then((res) => applyTabResults(res.items, Math.max(1, Math.ceil(res.total / 48))))
        .catch(() => {
          if (tabPage === 1) setTabItems([]);
        })
        .finally(() => {
          setLoadingTab(false);
          setLoadingMoreTab(false);
        });
      return;
    }
    const params =
      activeTab === 'subteam'
        ? { mode: 'list', slug: 'subteam', page: tabPage, limit: 48 }
        : activeTab === 'single'
          ? { mode: 'list', slug: 'phim-le', page: tabPage, limit: 48 }
          : activeTab === 'series'
            ? { mode: 'list', slug: 'phim-bo', page: tabPage, limit: 48 }
            : activeTab === 'hoathinh'
              ? { mode: 'list', slug: 'hoat-hinh', page: tabPage, limit: 48 }
              : activeTab === 'genres'
                ? { mode: 'genre', slug: selectedGenreSlug, page: tabPage, limit: 48 }
                : activeTab === 'countries'
                  ? { mode: 'country', slug: selectedCountrySlug, page: tabPage, limit: 48 }
                  : { mode: 'search', q: searchQuery.trim(), page: tabPage, limit: 48 };

    mobileApi
      .getVsmovCatalog({ ...params, sort: sortOrder })
      .then((res) => applyTabResults(res.items, res.pagination.totalPages))
      .catch(() => {
        if (tabPage === 1) setTabItems([]);
      })
      .finally(() => {
        setLoadingTab(false);
        setLoadingMoreTab(false);
      });
  }, [activeTab, selectedGenreSlug, selectedCountrySlug, sortOrder, tabPage, searchQuery]);

  const openMedia = async (item: MediaItemDTO) => {
    try {
      const detail = await mobileApi.getMediaDetail(item.id);
      const sources = detail.sources ?? [];
      const preferred = lowRamMode
        ? (sources.find((s) => (s.streamType === 'hls' || s.streamType === 'mp4') && s.quality !== '4K') ??
          sources.find((s) => s.streamType === 'hls' || s.streamType === 'mp4') ??
          sources[0] ??
          null)
        : (sources.find((s) => s.streamType === 'hls' || s.streamType === 'mp4') ??
          sources[0] ??
          null);
      setSelectedMedia(detail);
      setSelectedSource(preferred);
    } catch {
      setSelectedMedia(item);
      setSelectedSource(item.sources?.[0] ?? null);
    }
  };

  const handleAuthenticated = async (token: string, u: UserDTO) => {
    await AsyncStorage.setItem('cineflow_token', token);
    setUser(u);
  };

  const heroItem = homeData.vsmov[0] || homeData.featured[0] || homeData.ultraHd[0];

  const renderSection = (
    title: string,
    data: MediaItemDTO[],
    variant: 'poster' | 'landscape' = 'poster',
    viewAllTab?: TvTabKey,
  ) => {
    if (!data.length) return null;
    return (
      <View key={title} style={styles.sectionBlock}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{title}</Text>
          {viewAllTab ? (
            <Pressable
              onPress={() => {
                setActiveTab(viewAllTab);
                setTabPage(1);
              }}
              style={styles.viewAllBtn}
            >
              <Text style={styles.viewAllText}>Xem toàn bộ →</Text>
            </Pressable>
          ) : null}
        </View>
        <FlatList
          horizontal
          data={data}
          keyExtractor={(item) => `${title}-${item.id}`}
          renderItem={({ item }) => <FocusableCard media={item} onPress={openMedia} variant={variant} />}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.rowList}
          initialNumToRender={5}
          maxToRenderPerBatch={4}
          windowSize={3}
          removeClippedSubviews
          ListFooterComponent={
            viewAllTab ? (
              <Pressable
                onPress={() => {
                  setActiveTab(viewAllTab);
                  setTabPage(1);
                }}
                style={styles.viewMoreCard}
              >
                <Text style={styles.viewMoreTitle}>Xem toàn bộ →</Text>
                <Text style={styles.viewMoreSub}>Xem tiếp phim khác</Text>
              </Pressable>
            ) : null
          }
        />
      </View>
    );
  };

  const rawSections: Array<{
    title: string;
    data: MediaItemDTO[];
    variant: 'poster' | 'landscape';
    viewAllTab?: TvTabKey;
  }> = [
    { title: 'Phim Mới Cập Nhật', data: homeData.vsmov, variant: 'poster', viewAllTab: 'single' },
    { title: 'Phim Lẻ Tuyển Chọn', data: homeData.movies, variant: 'poster', viewAllTab: 'single' },
    { title: 'Phim Bộ Đang Hot', data: homeData.series, variant: 'poster', viewAllTab: 'series' },
    { title: 'Hoạt Hình & Anime', data: homeData.anime, variant: 'poster', viewAllTab: 'hoathinh' },
    { title: 'Subteam Độc Quyền', data: homeData.vsmovSubteam, variant: 'poster', viewAllTab: 'subteam' },
    { title: 'Phim 4K Chất Lượng Cao', data: homeData.ultraHd, variant: 'landscape' },
    { title: 'Phim & Giải Trí Việt Nam', data: homeData.vietnam, variant: 'landscape', viewAllTab: 'countries' },
  ];
  const homeSections = rawSections.filter((sec) => sec.data.length > 0);

  if (selectedMedia) {
    return (
      <SafeAreaView style={styles.root}>
        <StatusBar style="light" />
        <ScrollView style={styles.watchWrap}>
          <Pressable
            onPress={() => setSelectedMedia(null)}
            onFocus={() => setFocusedNav('back')}
            onBlur={() => setFocusedNav(null)}
            style={[styles.backBtn, focusedNav === 'back' && styles.focusedBtn]}
          >
            <Text style={styles.backBtnText}>← Quay lại danh sách</Text>
          </Pressable>

          {selectedSource ? (
            selectedSource.streamType === 'embed' ? (
              <View style={styles.embedNotice}>
                <Text style={styles.embedNoticeTitle}>Nguồn này dùng trình phát Web (Embed)</Text>
                <Text style={styles.embedNoticeDesc}>
                  Tập đang chọn phát qua iframe web ({selectedSource.streamUrl}). Vui lòng chọn server HLS/MP4 bên dưới nếu có, hoặc xem trên trình duyệt TV.
                </Text>
              </View>
            ) : (
              <NativePlayer
                source={selectedSource}
                onProgress={(pos, dur) => {
                  const profileId = user?.profiles[0]?.id;
                  if (!profileId) return;
                  mobileApi
                    .saveWatchProgress({
                      profileId,
                      mediaId: selectedMedia.id,
                      season: selectedSource.season,
                      episode: selectedSource.episode,
                      positionSeconds: pos,
                      durationSeconds: dur,
                    })
                    .catch(() => {});
                }}
              />
            )
          ) : null}

          <Text style={styles.watchTitle}>{selectedMedia.title}</Text>
          {selectedMedia.overview ? <Text style={styles.watchDesc}>{selectedMedia.overview}</Text> : null}

          <Text style={styles.sectionTitle}>Chọn Tập / Server ({selectedMedia.sources?.length ?? 0})</Text>
          <FlatList
            horizontal
            data={selectedMedia.sources ?? []}
            keyExtractor={(src) => src.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.serverList}
            initialNumToRender={12}
            maxToRenderPerBatch={12}
            windowSize={5}
            removeClippedSubviews
            renderItem={({ item: src }) => (
              <Pressable
                onPress={() => setSelectedSource(src)}
                onFocus={() => setFocusedNav(`src-${src.id}`)}
                onBlur={() => setFocusedNav(null)}
                style={[
                  styles.serverBtn,
                  src.id === selectedSource?.id && styles.serverBtnActive,
                  focusedNav === `src-${src.id}` && styles.focusedBtn,
                ]}
              >
                <Text style={[styles.serverText, src.id === selectedSource?.id && styles.serverTextActive]}>
                  {src.episode > 0 ? `Tập ${src.episode} • ` : ''}
                  {src.serverLabel} ({src.quality})
                </Text>
              </Pressable>
            )}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />

      <View style={styles.shell}>
        {/* Thanh điều hướng dọc bên trái kiểu Google TV / Netflix */}
        <View style={[styles.sidebar, { width: sidebarWidth }]}>
          <View style={styles.brandBox}>
            <View style={styles.logoMark}>
              <Text style={styles.logoMarkText}>
                <Text style={styles.logoRedL}>L</Text>▶
              </Text>
            </View>
            <View>
              <Text style={styles.brandText}>
                <Text style={styles.logoRedL}>L</Text> <Text style={styles.logoGreenCine}>Cine</Text>
              </Text>
              <Text style={styles.brandSub}>ANDROID TV</Text>
              <Text style={styles.brandAuthor}>design by Văn Lực</Text>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.navList}>
            {SIDEBAR_ITEMS.map((item) => {
              const isActive = activeTab === item.key;
              const isFocused = focusedNav === item.key;
              return (
                <Pressable
                  key={item.key}
                  onFocus={() => setFocusedNav(item.key)}
                  onBlur={() => setFocusedNav(null)}
                  onPress={() => {
                    setActiveTab(item.key);
                    setTabPage(1);
                  }}
                  style={[
                    styles.navItem,
                    isActive && styles.navItemActive,
                    isFocused && styles.navItemFocused,
                  ]}
                >
                  <Text style={[styles.navIcon, isActive && styles.navTextActive]}>{item.icon}</Text>
                  <Text style={[styles.navLabel, isActive && styles.navTextActive]} numberOfLines={1}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Pressable
            onPress={() => setQrVisible(true)}
            onFocus={() => setFocusedNav('qr')}
            onBlur={() => setFocusedNav(null)}
            style={[styles.qrBtn, focusedNav === 'qr' && styles.navItemFocused]}
          >
            <Text style={styles.qrBtnText}>
              {user ? user.profiles[0]?.name || 'Hồ sơ' : 'Đăng nhập QR'}
            </Text>
          </Pressable>
        </View>

        {/* Vùng nội dung chính */}
        <View style={styles.mainArea}>
          {activeTab === 'home' ? (
            <FlatList
              data={homeSections}
              keyExtractor={(sec) => sec.title}
              contentContainerStyle={styles.homeContent}
              initialNumToRender={3}
              maxToRenderPerBatch={2}
              windowSize={5}
              removeClippedSubviews
              ListHeaderComponent={
                heroItem ? (
                  <View style={[styles.heroCard, { height: heroHeight }]}>
                    {heroItem.backdropUrl || heroItem.posterUrl ? (
                      <Image
                        source={{ uri: heroItem.backdropUrl || heroItem.posterUrl || '' }}
                        style={styles.heroImg}
                        resizeMode="cover"
                      />
                    ) : null}
                    <View style={styles.heroOverlay} />
                    <View style={styles.heroBody}>
                      <View style={styles.heroBadges}>
                        <View style={styles.heroPill}>
                          <Text style={styles.heroPillText}>ĐỀ XUẤT HÔM NAY</Text>
                        </View>
                        {heroItem.releaseYear ? (
                          <Text style={styles.heroMetaText}>{heroItem.releaseYear}</Text>
                        ) : null}
                        {heroItem.rating ? (
                          <Text style={styles.heroRatingText}>★ {heroItem.rating.toFixed(1)}</Text>
                        ) : null}
                      </View>
                      <Text numberOfLines={2} style={styles.heroTitle}>
                        {heroItem.title}
                      </Text>
                      {heroItem.overview ? (
                        <Text numberOfLines={2} style={styles.heroDesc}>
                          {heroItem.overview}
                        </Text>
                      ) : null}
                      <Pressable
                        onPress={() => openMedia(heroItem)}
                        onFocus={() => setFocusedNav('hero-play')}
                        onBlur={() => setFocusedNav(null)}
                        style={[styles.heroPlayBtn, focusedNav === 'hero-play' && styles.focusedBtn]}
                      >
                        <Text style={styles.heroPlayText}>▶ Xem Ngay</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : null
              }
              renderItem={({ item: sec }) =>
                renderSection(sec.title, sec.data, sec.variant, sec.viewAllTab)
              }
            />
          ) : activeTab === 'settings' ? (
            <ScrollView style={styles.homeScroll} contentContainerStyle={styles.homeContent}>
              <Text style={styles.sectionTitle}>Cài đặt L Cine TV</Text>

              <View style={styles.settingCard}>
                <Text style={styles.settingTitle}>Tài khoản &amp; Đăng nhập</Text>
                <Text style={styles.settingDesc}>
                  {user
                    ? `Đang đăng nhập: ${user.email} (${user.profiles[0]?.name || 'Hồ sơ'})`
                    : 'Quét mã QR bằng điện thoại để đăng nhập nhanh lên TV.'}
                </Text>
                <Pressable
                  onPress={async () => {
                    if (user) {
                      await AsyncStorage.removeItem('cineflow_token');
                      setUser(null);
                    } else {
                      setQrVisible(true);
                    }
                  }}
                  style={styles.settingActionBtn}
                >
                  <Text style={styles.settingActionText}>
                    {user ? 'Đăng xuất' : 'Đăng nhập bằng mã QR'}
                  </Text>
                </Pressable>
              </View>

              <View style={styles.settingCard}>
                <Text style={styles.settingTitle}>Hiệu năng &amp; TV cấu hình thấp</Text>
                <Text style={styles.settingDesc}>
                  Ưu tiên luồng HD/1080p nhẹ thay vì 4K cho TV RAM 1GB–1.5GB: {lowRamMode ? 'ĐANG BẬT' : 'ĐANG TẮT'}
                </Text>
                <Pressable
                  onPress={async () => {
                    const next = !lowRamMode;
                    setLowRamMode(next);
                    await AsyncStorage.setItem('lcine_low_ram_mode', String(next));
                  }}
                  style={styles.pagerBtn}
                >
                  <Text style={styles.pagerText}>
                    {lowRamMode ? 'Tắt chế độ tiết kiệm RAM' : 'Bật chế độ tiết kiệm RAM'}
                  </Text>
                </Pressable>
              </View>

              <View style={styles.settingCard}>
                <Text style={styles.settingTitle}>Cập nhật phần mềm (Auto-Update)</Text>
                <Text style={styles.settingDesc}>
                  Phiên bản hiện tại: v{CURRENT_APP_VERSION} • Tự động cập nhật:{' '}
                  {autoUpdate ? 'ĐANG BẬT' : 'ĐANG TẮT'}
                </Text>
                <View style={styles.settingActionsRow}>
                  <Pressable
                    onPress={async () => {
                      const next = !autoUpdate;
                      setAutoUpdate(next);
                      await AsyncStorage.setItem('lcine_auto_update', String(next));
                    }}
                    style={styles.pagerBtn}
                  >
                    <Text style={styles.pagerText}>
                      {autoUpdate ? 'Tắt tự động cập nhật' : 'Bật tự động cập nhật'}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={async () => {
                      try {
                        const info = await mobileApi.getAppVersion();
                        setUpdateDownloadUrl(info.downloadUrl);
                        setUpdateMsg(
                          info.version === CURRENT_APP_VERSION
                            ? `Đang dùng bản mới nhất (v${CURRENT_APP_VERSION}).`
                            : `Có bản mới v${info.version}!`,
                        );
                      } catch {
                        setUpdateMsg('Không kiểm tra được bản cập nhật.');
                      }
                    }}
                    style={styles.settingActionBtn}
                  >
                    <Text style={styles.settingActionText}>Kiểm tra cập nhật</Text>
                  </Pressable>
                </View>
                {updateMsg ? <Text style={styles.updateMsgText}>{updateMsg}</Text> : null}
                {updateDownloadUrl ? (
                  <Pressable
                    onPress={() => Linking.openURL(updateDownloadUrl)}
                    style={[styles.settingActionBtn, { marginTop: 10 }]}
                  >
                    <Text style={styles.settingActionText}>Tải &amp; Cài đặt bản mới (.APK)</Text>
                  </Pressable>
                ) : null}
              </View>
            </ScrollView>
          ) : (
            <View style={styles.tabBody}>
              {activeTab !== 'livetv' && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.genreBar}>
                  {(
                    [
                      { key: 'updated', label: 'Mới cập nhật' },
                      { key: 'year_desc', label: 'Năm mới → cũ' },
                      { key: 'rating_desc', label: 'Điểm cao' },
                    ] as const
                  ).map((opt) => {
                    const active = sortOrder === opt.key;
                    return (
                      <Pressable
                        key={opt.key}
                        onPress={() => {
                          setSortOrder(opt.key);
                          setTabPage(1);
                        }}
                        style={[styles.genrePill, active && styles.genrePillActive]}
                      >
                        <Text style={[styles.genrePillText, active && styles.genrePillTextActive]}>
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              )}
              {activeTab === 'genres' && genres.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.genreBar}>
                  {genres.map((g) => {
                    const active = selectedGenreSlug === g.slug;
                    return (
                      <Pressable
                        key={g.slug}
                        onPress={() => {
                          setSelectedGenreSlug(g.slug);
                          setTabPage(1);
                        }}
                        onFocus={() => setFocusedNav(`genre-${g.slug}`)}
                        onBlur={() => setFocusedNav(null)}
                        style={[
                          styles.genrePill,
                          active && styles.genrePillActive,
                          focusedNav === `genre-${g.slug}` && styles.focusedBtn,
                        ]}
                      >
                        <Text style={[styles.genrePillText, active && styles.genrePillTextActive]}>
                          {g.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              )}

              {activeTab === 'countries' && countries.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.genreBar}>
                  {countries.map((c) => {
                    const active = selectedCountrySlug === c.slug;
                    return (
                      <Pressable
                        key={c.slug}
                        onPress={() => {
                          setSelectedCountrySlug(c.slug);
                          setTabPage(1);
                        }}
                        onFocus={() => setFocusedNav(`country-${c.slug}`)}
                        onBlur={() => setFocusedNav(null)}
                        style={[
                          styles.genrePill,
                          active && styles.genrePillActive,
                          focusedNav === `country-${c.slug}` && styles.focusedBtn,
                        ]}
                      >
                        <Text style={[styles.genrePillText, active && styles.genrePillTextActive]}>
                          {c.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              )}

              {activeTab === 'search' && (
                <View style={styles.searchRow}>
                  <TextInput
                    value={searchQuery}
                    onChangeText={(txt) => {
                      setSearchQuery(txt);
                      setTabPage(1);
                    }}
                    placeholder="Nhập tên phim cần tìm..."
                    placeholderTextColor="#94A3B8"
                    style={styles.searchInput}
                  />
                </View>
              )}

              {loadingTab ? (
                <View style={styles.centerBox}>
                  <ActivityIndicator size="large" color="#00CC4C" />
                </View>
              ) : (
                <FlatList
                  ref={gridRef}
                  data={tabItems}
                  keyExtractor={(item) => item.id}
                  numColumns={gridCols}
                  key={`tv-grid-${gridCols}`}
                  contentContainerStyle={styles.gridContent}
                  initialNumToRender={8}
                  maxToRenderPerBatch={8}
                  windowSize={5}
                  removeClippedSubviews
                  onEndReachedThreshold={0.4}
                  onEndReached={() => {
                    if (!loadingMoreTab && !loadingTab && tabPage < tabTotalPages) {
                      setTabPage((p) => p + 1);
                    }
                  }}
                  renderItem={({ item }) => (
                    <View style={styles.gridCell}>
                      <FocusableCard
                        media={item}
                        onPress={openMedia}
                        variant="poster"
                        widthOverride={isCompact || Platform.isTV ? gridCardWidth : gridCardWidth}
                      />
                    </View>
                  )}
                  ListFooterComponent={
                    <View style={styles.pagerRow}>
                      {loadingMoreTab ? <ActivityIndicator size="small" color="#00CC4C" /> : null}
                      {!loadingMoreTab && tabPage < tabTotalPages ? (
                        <Pressable
                          onPress={() => setTabPage((p) => p + 1)}
                          style={styles.settingActionBtn}
                        >
                          <Text style={styles.settingActionText}>
                            Xem thêm phim ({tabItems.length} đang hiện)
                          </Text>
                        </Pressable>
                      ) : null}
                      {tabItems.length > 12 ? (
                        <Pressable
                          onPress={() => gridRef.current?.scrollToOffset({ offset: 0, animated: true })}
                          style={styles.pagerBtn}
                        >
                          <Text style={styles.pagerText}>↑ Lên đầu trang</Text>
                        </Pressable>
                      ) : null}
                    </View>
                  }
                />
              )}
            </View>
          )}
        </View>
      </View>

      <QrTvLoginModal
        visible={qrVisible}
        onClose={() => setQrVisible(false)}
        onAuthenticated={handleAuthenticated}
      />

      {availableUpdate ? (
        <View style={styles.updateOverlay}>
          <View style={styles.updateModal}>
            <Text style={styles.updateModalTitle}>
              Có bản cập nhật mới v{availableUpdate.version}
            </Text>
            <Text style={styles.updateModalSub}>
              Phiên bản hiện tại: v{CURRENT_APP_VERSION}
            </Text>
            {availableUpdate.changelog.map((line) => (
              <Text key={line} style={styles.updateModalItem}>
                • {line}
              </Text>
            ))}
            <View style={styles.updateModalActions}>
              <Pressable
                onPress={() => setAvailableUpdate(null)}
                style={styles.pagerBtn}
              >
                <Text style={styles.pagerText}>Để sau</Text>
              </Pressable>
              <Pressable
                onPress={() => Linking.openURL(availableUpdate.downloadUrl)}
                style={styles.settingActionBtn}
              >
                <Text style={styles.settingActionText}>Cập nhật ngay (.APK)</Text>
              </Pressable>
            </View>
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#090B10' },
  shell: { flex: 1, flexDirection: 'row' },
  sidebar: {
    width: 176,
    backgroundColor: '#0D1017',
    borderRightWidth: 1,
    borderRightColor: 'rgba(255,255,255,0.08)',
    paddingVertical: 18,
    paddingHorizontal: 12,
    justifyContent: 'space-between',
  },
  tvSidebar: { width: 240, paddingHorizontal: 16 },
  brandBox: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18, paddingHorizontal: 4 },
  logoMark: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#111622',
    borderWidth: 2,
    borderColor: '#00CC4C',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoMarkText: { color: '#00CC4C', fontSize: 15, fontWeight: '900' },
  logoRedL: { color: '#EF4444' },
  logoGreenCine: { color: '#00CC4C' },
  brandText: { color: '#FFFFFF', fontSize: 18, fontWeight: '900' },
  brandSub: { color: '#CBD5E1', fontSize: 10, fontWeight: '700', marginTop: 2, letterSpacing: 0.8 },
  brandAuthor: { color: '#94A3B8', fontSize: 10, fontWeight: '500', marginTop: 1 },
  navList: { gap: 6 },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  navItemActive: { backgroundColor: '#00CC4C' },
  navItemFocused: { borderColor: '#FFFFFF', backgroundColor: '#1B2232' },
  navIcon: { color: '#CBD5E1', fontSize: 18, width: 22, textAlign: 'center' },
  navLabel: { color: '#CBD5E1', fontSize: 16, fontWeight: '700', flex: 1 },
  navTextActive: { color: '#051B0D', fontWeight: '900' },
  qrBtn: {
    marginTop: 12,
    backgroundColor: '#141821',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  qrBtnText: { color: '#00CC4C', fontSize: 12, fontWeight: '800' },
  mainArea: { flex: 1 },
  homeScroll: { flex: 1 },
  homeContent: { padding: 20, paddingBottom: 48 },
  heroCard: {
    height: Platform.isTV ? 300 : 230,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#121620',
    marginBottom: 22,
    position: 'relative',
    justifyContent: 'flex-end',
  },
  heroImg: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%', opacity: 0.78 },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(9, 11, 16, 0.52)',
  },
  heroBody: { padding: 22, maxWidth: 620 },
  heroBadges: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  heroPill: { backgroundColor: '#00CC4C', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  heroPillText: { color: '#051B0D', fontSize: 10, fontWeight: '900' },
  heroMetaText: { color: '#E2E8F0', fontSize: 12, fontWeight: '700' },
  heroRatingText: { color: '#00CC4C', fontSize: 12, fontWeight: '800' },
  heroTitle: { color: '#FFFFFF', fontSize: Platform.isTV ? 28 : 22, fontWeight: '900' },
  heroDesc: { color: '#CBD5E1', fontSize: 13, marginTop: 6, lineHeight: 18 },
  heroPlayBtn: {
    marginTop: 14,
    alignSelf: 'flex-start',
    backgroundColor: '#00CC4C',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  heroPlayText: { color: '#051B0D', fontSize: 14, fontWeight: '900' },
  focusedBtn: { borderColor: '#FFFFFF' },
  sectionBlock: { marginBottom: 18 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  viewAllBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#141821',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  viewAllText: { color: '#00CC4C', fontSize: 12, fontWeight: '800' },
  viewMoreCard: {
    width: 150,
    height: 220,
    borderRadius: 14,
    backgroundColor: '#121620',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },
  viewMoreTitle: { color: '#00CC4C', fontSize: 14, fontWeight: '900' },
  viewMoreSub: { color: '#94A3B8', fontSize: 11, marginTop: 4, textAlign: 'center' },
  rowList: { paddingVertical: 4 },
  tabBody: { flex: 1, paddingHorizontal: 18, paddingTop: 16 },
  genreBar: { maxHeight: 46, marginBottom: 14 },
  genrePill: {
    marginRight: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#141821',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  genrePillActive: { backgroundColor: '#00CC4C', borderColor: '#00CC4C' },
  genrePillText: { color: '#E2E8F0', fontSize: 12, fontWeight: '700' },
  genrePillTextActive: { color: '#051B0D', fontWeight: '900' },
  searchRow: { marginBottom: 14 },
  searchInput: {
    backgroundColor: '#141821',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    color: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
  },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  gridContent: { paddingBottom: 40 },
  gridCell: { flex: 1, marginBottom: 16 },
  pagerRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 16, paddingVertical: 16 },
  pagerBtn: {
    backgroundColor: '#141821',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  pagerBtnDisabled: { opacity: 0.4 },
  pagerText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  pagerInfo: { color: '#94A3B8', fontSize: 13 },
  watchWrap: { padding: 24 },
  backBtn: {
    alignSelf: 'flex-start',
    marginBottom: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#141821',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  backBtnText: { color: '#00CC4C', fontSize: 14, fontWeight: '800' },
  embedNotice: {
    aspectRatio: 16 / 9,
    backgroundColor: '#141821',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  embedNoticeTitle: { color: '#F59E0B', fontSize: 16, fontWeight: '800', marginBottom: 8 },
  embedNoticeDesc: { color: '#CBD5E1', fontSize: 13, textAlign: 'center', lineHeight: 20 },
  watchTitle: { color: '#FFFFFF', fontSize: 24, fontWeight: '900', marginTop: 16 },
  watchDesc: { color: '#CBD5E1', fontSize: 14, marginTop: 8, lineHeight: 20 },
  serverList: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 40 },
  serverBtn: {
    backgroundColor: '#141821',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  serverBtnActive: { backgroundColor: '#00CC4C', borderColor: '#00CC4C' },
  serverText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  serverTextActive: { color: '#051B0D', fontWeight: '900' },
  settingCard: {
    backgroundColor: '#121620',
    borderRadius: 14,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  settingTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', marginBottom: 6 },
  settingDesc: { color: '#94A3B8', fontSize: 13, marginBottom: 14, lineHeight: 19 },
  settingActionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  settingActionBtn: {
    alignSelf: 'flex-start',
    backgroundColor: '#00CC4C',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  settingActionText: { color: '#051B0D', fontSize: 13, fontWeight: '900' },
  updateMsgText: { color: '#00CC4C', fontSize: 13, fontWeight: '700', marginTop: 12 },
  updateOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  updateModal: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: '#121620',
    borderRadius: 16,
    padding: 22,
    borderWidth: 2,
    borderColor: '#00CC4C',
  },
  updateModalTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '900', marginBottom: 4 },
  updateModalSub: { color: '#94A3B8', fontSize: 13, marginBottom: 12 },
  updateModalItem: { color: '#E2E8F0', fontSize: 13, marginBottom: 6, lineHeight: 19 },
  updateModalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 16 },
});
