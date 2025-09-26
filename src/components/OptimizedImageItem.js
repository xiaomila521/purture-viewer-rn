import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';

const OptimizedImageItem = ({ item, onPress, onError }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const handlePress = useCallback(() => {
    onPress?.(item);
  }, [item, onPress]);

  const handleLoadStart = useCallback(() => {
    setLoading(true);
    setError(false);
  }, []);

  const handleLoad = useCallback(() => {
    setLoading(false);
    setError(false);
    setRetryCount(0);
  }, []);

  const handleError = useCallback(() => {
    setLoading(false);
    setError(true);
    
    if (retryCount < 3) {
      // 自动重试
      setTimeout(() => {
        setRetryCount(prev => prev + 1);
        setError(false);
        setLoading(true);
      }, 1000 * (retryCount + 1)); // 递增延迟
    } else {
      onError?.(item);
    }
  }, [item, onError, retryCount]);

  // 预加载图片
  useEffect(() => {
    const preloadImage = async () => {
      try {
        await Image.prefetch(item.url, {
          priority: 'high',
          cachePolicy: 'immutable',
        });
      } catch (error) {
        console.log('预加载失败:', item.url);
      }
    };
    
    preloadImage();
  }, [item.url]);

  return (
    <TouchableOpacity style={styles.container} onPress={handlePress}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: item.url }}
          style={styles.image}
          contentFit="cover"
          priority="high"
          cachePolicy="immutable"
          onLoadStart={handleLoadStart}
          onLoad={handleLoad}
          onError={handleError}
          transition={200}
        />
        
        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="small" color="#007AFF" />
            {retryCount > 0 && (
              <Text style={styles.retryText}>重试中... ({retryCount}/3)</Text>
            )}
          </View>
        )}
        
        {error && retryCount >= 3 && (
          <View style={styles.errorOverlay}>
            <Text style={styles.errorText}>加载失败</Text>
          </View>
        )}
      </View>
      
      <View style={styles.overlay}>
        <Text style={styles.title} numberOfLines={2}>
          {item.title || 'Untitled'}
        </Text>
        <Text style={styles.author} numberOfLines={1}>
          {item.author || 'Unknown'}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 8,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 200,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  retryText: {
    color: '#666',
    fontSize: 12,
    marginTop: 4,
  },
  errorOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 8,
  },
  title: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  author: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
  },
});

export default OptimizedImageItem;
