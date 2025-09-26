import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Text,
  Alert,
  FlatList,
  Dimensions,
} from 'react-native';
import SmartImageItem from './SmartImageItem';
import { getImages } from '../api';

const { width: screenWidth } = Dimensions.get('window');
const ITEM_WIDTH = (screenWidth - 30) / 2;

const SmartWaterfallGrid = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // 计算瀑布流布局
  const waterfallData = useMemo(() => {
    const columns = [[], []]; // 两列
    const columnHeights = [0, 0];

    images.forEach((image, index) => {
      const aspectRatio = image.height / image.width;
      const itemHeight = ITEM_WIDTH * aspectRatio;

      const shorterColumn = columnHeights[0] <= columnHeights[1] ? 0 : 1;
      
      columns[shorterColumn].push({
        ...image,
        index,
        width: ITEM_WIDTH,
        height: itemHeight,
        column: shorterColumn,
        top: columnHeights[shorterColumn],
      });

      columnHeights[shorterColumn] += itemHeight + 10;
    });

    return columns.flat();
  }, [images]);

  // 加载图片
  const loadImages = useCallback(async (pageNum = 1, isRefresh = false) => {
    if (loading) return;
    
    setLoading(true);
    if (isRefresh) {
      setRefreshing(true);
    }

    try {
      const result = await getImages(pageNum, 20);
      
      if (result.success) {
        if (isRefresh) {
          setImages(result.data);
          setPage(1);
        } else {
          setImages(prev => [...prev, ...result.data]);
          setPage(pageNum);
        }
        setHasMore(result.hasMore);
      } else {
        Alert.alert('错误', result.error || '加载失败');
      }
    } catch (error) {
      Alert.alert('错误', '网络请求失败');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [loading]);

  // 初始加载
  useEffect(() => {
    loadImages(1, true);
  }, []);

  // 下拉刷新
  const handleRefresh = useCallback(() => {
    loadImages(1, true);
  }, [loadImages]);

  // 加载更多
  const handleLoadMore = useCallback(() => {
    if (hasMore && !loading) {
      loadImages(page + 1, false);
    }
  }, [hasMore, loading, page, loadImages]);

  // 图片点击
  const handleImagePress = useCallback((item) => {
    Alert.alert('图片信息', `标题: ${item.title}\n作者: ${item.author}`);
  }, []);

  // 图片加载失败
  const handleImageError = useCallback((item) => {
    console.log('图片加载失败:', item.url);
    // 从列表中移除失败的图片
    setImages(prev => prev.filter(img => img.id !== item.id));
  }, []);

  // 渲染图片项
  const renderItem = useCallback(({ item }) => (
    <View style={[styles.itemContainer, { 
      width: item.width, 
      height: item.height,
      position: 'absolute',
      left: item.column * (ITEM_WIDTH + 10),
      top: item.top,
    }]}>
      <SmartImageItem
        item={item}
        onPress={handleImagePress}
        onError={handleImageError}
      />
    </View>
  ), [handleImagePress, handleImageError]);

  // 渲染加载指示器
  const renderFooter = useCallback(() => {
    if (!loading) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color="#007AFF" />
        <Text style={styles.footerText}>加载中...</Text>
      </View>
    );
  }, [loading]);

  // 计算容器高度
  const containerHeight = useMemo(() => {
    const maxHeight = Math.max(...waterfallData.map(item => item.top + item.height));
    return maxHeight + 100;
  }, [waterfallData]);

  return (
    <View style={styles.container}>
      <FlatList
        data={waterfallData}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#007AFF']}
            tintColor="#007AFF"
          />
        }
        ListFooterComponent={renderFooter}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              {refreshing ? '正在刷新...' : '暂无图片'}
            </Text>
          </View>
        }
        contentContainerStyle={{ height: containerHeight }}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={10}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  itemContainer: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerText: {
    marginLeft: 8,
    color: '#666',
    fontSize: 14,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
  },
});

export default SmartWaterfallGrid;
