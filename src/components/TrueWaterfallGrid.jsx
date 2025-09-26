import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Text,
  Alert,
  Image,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import SmartImageItem from './SmartImageItem';
import ApiStatusIndicator from './ApiStatusIndicator';
import ImagePreview from './ImagePreview';
import OptimizedImage from './OptimizedImage';
import { getImages, switchApi, getCurrentApiInfo } from '../api';
import WaterfallFlow from 'react-native-waterfall-flow';

const { width: screenWidth } = Dimensions.get('window');
const COLUMNS = 2;
const ITEM_WIDTH = (screenWidth - 20) / COLUMNS;
const ITEM_SPACING = 5;

const TrueWaterfallGrid = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState(null);

  // 瀑布流布局数据
  const [waterfallData, setWaterfallData] = useState([]);
  const [columnHeights, setColumnHeights] = useState([0, 0]);
  const [apiSource, setApiSource] = useState('Loading...');
  
  // 图片预览状态
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);

  // 计算真正的瀑布流布局
  const calculateWaterfallLayout = useCallback((imageList) => {
    const columns = Array(COLUMNS).fill(0);
    const layoutData = [];

    imageList.forEach((image, index) => {
      const aspectRatio = image.height / image.width;
      const itemHeight = ITEM_WIDTH * aspectRatio;
      
      // 找到最短的列
      const shortestColumnIndex = columns.indexOf(Math.min(...columns));
      
      layoutData.push({
        ...image,
        id: `${image.id}_${index}`,
        height: itemHeight,
        column: shortestColumnIndex,
        x: shortestColumnIndex * (ITEM_WIDTH + ITEM_SPACING),
        y: columns[shortestColumnIndex],
      });
      
      // 更新列高度
      columns[shortestColumnIndex] += itemHeight + ITEM_SPACING;
    });

    return { layoutData, columnHeights: columns };
  }, []);

  // 加载图片数据
  const loadImages = useCallback(async (pageNum = 1, isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
        // 刷新时立即清空旧图片，提供更好的用户体验
        setImages([]);
        setWaterfallData([]);
        setColumnHeights([0, 0]);
      } else if (pageNum === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      setError(null);
      const result = await getImages(pageNum, 12);
      console.log(result);
      
      if (result.success) {
        let newImages;
        if (isRefresh || pageNum === 1) {
          newImages = result.data;
          // 立即更新图片数据，提供更好的用户体验
          setImages(newImages);
          console.log('刷新图片，加载了', newImages.length, '张图片');
          
          // 立即计算布局，确保新图片快速显示
          const { layoutData, columnHeights } = calculateWaterfallLayout(newImages);
          setWaterfallData(layoutData);
          setColumnHeights(columnHeights);
        } else {
          newImages = [...images, ...result.data];
          setImages(newImages);
          console.log('加载更多图片，新增', result.data.length, '张，总共', newImages.length, '张');
          
          // 计算布局
          const { layoutData, columnHeights } = calculateWaterfallLayout(newImages);
          setWaterfallData(layoutData);
          setColumnHeights(columnHeights);
        }
        
        // 更新API源显示
        if (result.apiSource) {
          setApiSource(result.apiSource);
        }
        
        setPage(pageNum);
        setHasMore(result.hasMore);
        console.log('页面状态:', { page: pageNum, hasMore: result.hasMore });
      } else {
        setError(result.error);
        Alert.alert('错误', '加载图片失败，请重试');
      }
    } catch (err) {
      setError(err.message);
      Alert.alert('错误', '网络请求失败，请检查网络连接');
    } finally {
      setLoading(false);
      // setRefreshing(false);
      setTimeout(()=>{
        setRefreshing(false);
      },100)
      setTimeout(()=>{
        setLoadingMore(false);
      },200)
    }
  }, [images, calculateWaterfallLayout]);

  // 初始加载
  useEffect(() => {
    loadImages(1);
  }, []);

  // 下拉刷新
  const onRefresh = useCallback(() => {
    console.log('开始下拉刷新...');
    loadImages(1, true);
  }, [loadImages]);

  // 上拉加载更多
  const onLoadMore = useCallback(() => {
    console.log('onLoadMore triggered:', { loadingMore, hasMore, loading, page });
    if (!loadingMore && hasMore && !loading && !refreshing) {
      console.log('Loading more images...');
      loadImages(page + 1);
    }
  }, [loadingMore, hasMore, loading, refreshing, page, loadImages]);

  // API切换功能
  const handleSwitchApi = useCallback(() => {
    // 手动切换API
    const newApiName = switchApi();
    setApiSource(newApiName);
    // 重新加载第一页
    loadImages(1, true);
  }, [loadImages]);

  // 图片点击事件
  const handleImagePress = useCallback((item) => {
    const index = waterfallData.findIndex(img => img.id === item.id);
    console.log('点击图片 - item.id:', item.id, '找到的索引:', index, '总图片数:', images.length);
    if (index !== -1) {
      setPreviewIndex(index);
      setPreviewVisible(true);
    }
  }, [images]);

  // 处理图片加载失败
  const handleImageError = useCallback((item) => {
    console.log('图片加载失败，从列表中移除:', item.url);
    setImages(prevImages => {
      const newImages = prevImages.filter(img => img.id !== item.id);
      
      // 如果当前预览的图片被移除，关闭预览
      if (previewVisible && previewIndex >= newImages.length) {
        setPreviewVisible(false);
        setPreviewIndex(0);
      } else if (previewVisible && previewIndex > prevImages.findIndex(img => img.id === item.id)) {
        // 如果移除的图片在当前预览图片之前，调整预览索引
        setPreviewIndex(prevIndex => Math.max(0, prevIndex - 1));
      }
      
      // 重新计算瀑布流布局
      const { layoutData, columnHeights } = calculateWaterfallLayout(newImages);
      setWaterfallData(layoutData);
      setColumnHeights(columnHeights);
      return newImages;
    });
  }, [calculateWaterfallLayout, previewVisible, previewIndex]);

  // 关闭图片预览
  const handleClosePreview = useCallback(() => {
    setPreviewVisible(false);
  }, []);

  // 预览索引变化
  const handlePreviewIndexChange = useCallback((index) => {
    setPreviewIndex(index);
  }, []);

  // 渲染图片项
  const renderItem = useCallback((item) => (
    <View
      key={item.id}
      style={[
        styles.itemContainer,
        {
          left: item.x,
          top: item.y,
          width: ITEM_WIDTH,
          height: item.height,
        }
      ]}
    >
      <SmartImageItem 
        item={item} 
        onPress={handleImagePress}
        onError={handleImageError}
      />
    </View>
  ), [handleImagePress, handleImageError]);

  // 渲染加载更多指示器
  const renderFooter = useCallback(() => {
    if (!loadingMore && !hasMore) {
      return (
        <View style={styles.footer}>
          <Text style={styles.footerText}>没有更多图片了</Text>
        </View>
      );
    }
    
    if (!loadingMore) return null;
    
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color="#007AFF" />
        <Text style={styles.footerText}>加载中...</Text>
      </View>
    );
  }, [loadingMore, hasMore]);

  // 渲染空状态
  const renderEmpty = useCallback(() => {
    if (loading) return null;
    
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>暂无图片</Text>
      </View>
    );
  }, [loading]);

  // 计算容器高度
  const containerHeight = Math.max(...columnHeights) + 100;

  if (loading && images.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>加载中...</Text>
      </View>
    );
  }


  return (
    <View style={styles.container}>
      <WaterfallFlow
        style={{paddingHorizontal: 6,}}
        data={waterfallData}
        numColumns={2}
        refreshing={refreshing}
        onRefresh={onRefresh}
        onEndReached={onLoadMore}
        onEndReachedThreshold={0.1}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={12}
        ListEmptyComponent = {
          refreshing ? null : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>暂无图片</Text>
            </View>
          )
        }
        ListFooterComponent={renderFooter}
        renderItem={({ item, index, columnIndex })=>{
          return (
            <TouchableOpacity 
              style={{
                paddingTop: 3,
                paddingBottom: 3,
                // paddingLeft: columnIndex === 0 ? 12 : 6,
                paddingRight: columnIndex === 0 ? 6 : 12,
              }}
              onPress={() => handleImagePress(item)}
              activeOpacity={0.8}
            >
              <OptimizedImage
                source={{ uri: item.url }}
                style={{ width: ITEM_WIDTH, height: item.height, borderRadius: 5 }}
                resizeMode="cover"
                priority="normal"
                cache="immutable"
                onLoad={() => console.log('图片加载成功:', item.url)}
                onError={() => handleImageError(item)}
              />
            </TouchableOpacity>
          )
        }}
      />
      
      {/* API状态指示器 */}
      {/* <ApiStatusIndicator 
        apiSource={apiSource}
        onSwitchApi={handleSwitchApi}
      /> */}
      
      {/* 刷新状态指示器 */}
      {refreshing && (
        <View style={styles.refreshIndicator}>
          <ActivityIndicator size="small" color="#007AFF" />
          <Text style={styles.refreshText}>正在刷新...</Text>
        </View>
      )}
      
      {/* 调试信息 - 开发时显示 */}
      {/* {__DEV__ && (
        <View style={styles.debugInfo}>
          <Text style={styles.debugText}>
            页面: {page} | 图片: {images.length} | 加载中: {loadingMore ? '是' : '否'} | 有更多: {hasMore ? '是' : '否'} | 刷新中: {refreshing ? '是' : '否'}
          </Text>
        </View>
      )} */}
      
      {/* 图片预览组件 */}
      <ImagePreview
        visible={previewVisible}
        images={waterfallData}
        currentIndex={previewIndex}
        onClose={handleClosePreview}
        onIndexChange={handlePreviewIndexChange}
        onImageError={handleImageError}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  waterfallContainer: {
    position: 'relative',
    paddingHorizontal: 5,
  },
  itemContainer: {
    position: 'absolute',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    marginTop: 20,
    minHeight: 50,
  },
  footerText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
  debugInfo: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 8,
    borderRadius: 4,
  },
  debugText: {
    color: '#fff',
    fontSize: 12,
    textAlign: 'center',
  },
  refreshIndicator: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    // backgroundColor: 'rgba(0, 122, 255, 0.1)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginHorizontal: 20,
    borderRadius: 20,
    zIndex: 1000,
  },
  refreshText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
});

export default TrueWaterfallGrid;
