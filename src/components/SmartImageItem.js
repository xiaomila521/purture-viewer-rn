import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';

const { width: screenWidth } = Dimensions.get('window');
const itemWidth = (screenWidth - 20) / 2; // 瀑布流中的固定宽度

const SmartImageItem = ({ item, onPress, onError }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [shouldShow, setShouldShow] = useState(true);
  
  const aspectRatio = item.height / item.width;
  const itemHeight = itemWidth * aspectRatio;
  const MAX_RETRIES = 2; // 最多重试2次

  // 预加载图片
  useEffect(() => {
    const preloadImage = () => {
      Image.prefetch(item.url, {
        priority: 'normal',
        cachePolicy: 'immutable',
      })
        .then(() => {
          setImageLoaded(true);
          setLoading(false);
        })
        .catch(() => {
          if (retryCount < MAX_RETRIES) {
            // 重试
            setRetryCount(prev => prev + 1);
            setTimeout(() => {
              preloadImage();
            }, 1000 * (retryCount + 1)); // 递增延迟
          } else {
            // 重试失败，隐藏图片
            setError(true);
            setLoading(false);
            setShouldShow(false);
          }
        });
    };

    preloadImage();
  }, [item.url, retryCount]);

  const handleImageLoad = () => {
    setLoading(false);
  };

  const handleImageError = () => {
    if (retryCount < MAX_RETRIES) {
      // 重试
      setRetryCount(prev => prev + 1);
      setTimeout(() => {
        // 重新加载图片
        setLoading(true);
        setError(false);
      }, 1000 * (retryCount + 1));
    } else {
      // 重试失败，通知父组件移除图片
      setLoading(false);
      setError(true);
      setShouldShow(false);
      onError?.(item);
    }
  };

  // 如果图片加载失败且不应该显示，返回null
  if (!shouldShow) {
    return null;
  }

  return (
    <TouchableOpacity 
      style={[styles.container, { width: itemWidth, height: itemHeight }]} 
      onPress={() => onPress(item)}
      activeOpacity={0.8}
    >
      {loading && (
        <View style={[styles.loadingContainer, { width: itemWidth, height: itemHeight }]}>
          <ActivityIndicator size="small" color="#007AFF" />
          <Text style={styles.loadingText}>
            {retryCount > 0 ? `重试中... (${retryCount}/${MAX_RETRIES})` : '加载中...'}
          </Text>
        </View>
      )}
      
      {!error && (
        <Image
          source={{ 
            uri: item.url,
            priority: 'normal',
            cachePolicy: 'immutable',
          }}
          style={[
            styles.image, 
            { 
              width: itemWidth, 
              height: itemHeight,
              opacity: imageLoaded ? 1 : 0.3,
            }
          ]}
          contentFit="cover"
          onLoad={handleImageLoad}
          onError={handleImageError}
          transition={200}
        />
      )}
      
      <View style={styles.overlay}>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.author}>
          {item.author}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 4,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  image: {
    borderRadius: 6,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 6,
  },
  loadingText: {
    marginTop: 5,
    fontSize: 9,
    color: '#666',
    textAlign: 'center',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 5,
  },
  title: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 1,
  },
  author: {
    color: '#fff',
    fontSize: 8,
    opacity: 0.8,
  },
});

export default SmartImageItem;
