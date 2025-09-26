import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Modal,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Text,
  StatusBar,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Image } from 'expo-image';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const ImagePreview = ({ 
  visible, 
  images, 
  currentIndex, 
  onClose, 
  onIndexChange,
  onImageError 
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageLoading, setImageLoading] = useState(false);
  const scrollViewRef = useRef(null);

  // 初始化当前图片索引
  useEffect(() => {
    if (visible && currentIndex >= 0 && currentIndex < images.length) {
      console.log('预览初始化 - currentIndex:', currentIndex, 'images.length:', images.length);
      setCurrentImageIndex(currentIndex);
      // 只在预览刚打开时设置滚动位置
      if (scrollViewRef.current) {
        scrollViewRef.current.scrollTo({ x: currentIndex * screenWidth, animated: false });
      }
    } else if (!visible) {
      // 预览关闭时重置状态
      setCurrentImageIndex(0);
      setImageLoading(false);
    }
  }, [visible, currentIndex, images.length]);

  // 预加载高清图片
  useEffect(() => {
    if (visible && images.length > 0) {
      const preloadHighResImages = async () => {
        console.log('开始预加载高清图片...');
        const preloadPromises = images.map(async (image, index) => {
          const highResUrl = image.urlLarge || image.urlOriginal || image.url;
          try {
            await Image.prefetch(highResUrl, {
              priority: 'high',
              cachePolicy: 'immutable',
            });
            console.log(`高清图片预加载成功 ${index + 1}/${images.length}:`, highResUrl);
          } catch (error) {
            console.log(`高清图片预加载失败 ${index + 1}/${images.length}:`, error);
          }
        });
        
        await Promise.allSettled(preloadPromises);
        console.log('高清图片预加载完成');
      };
      
      preloadHighResImages();
    }
  }, [visible, images]);

  // 处理图片索引变化
  const handleIndexChange = useCallback((index) => {
    setCurrentImageIndex(index);
    onIndexChange?.(index);
  }, [onIndexChange]);

  // 关闭预览
  const handleClose = useCallback(() => {
    onClose?.();
  }, [onClose]);

  // 滚动到指定图片
  const scrollToImage = useCallback((index) => {
    if (scrollViewRef.current && index >= 0 && index < images.length) {
      scrollViewRef.current.scrollTo({
        x: index * screenWidth,
        animated: true,
      });
    }
  }, [images.length]);

  // 处理滚动事件 - 添加防抖机制
  const handleScroll = useCallback((event) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffsetX / screenWidth);
    
    // 只有在索引真正改变时才更新状态
    if (index !== currentImageIndex && index >= 0 && index < images.length) {
      // 使用 requestAnimationFrame 确保在下一帧更新，减少闪烁
      requestAnimationFrame(() => {
        handleIndexChange(index);
      });
    }
  }, [currentImageIndex, images.length, handleIndexChange]);

  // 渲染单张图片 - 优化渲染性能
  const renderImage = useCallback((image, index) => {
    const isCurrentImage = index === currentImageIndex;
    
    return (
      <View key={image.id || index} style={styles.imageContainer}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          maximumZoomScale={3}
          minimumZoomScale={1}
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
          bounces={false}
          centerContent={true}
        >
          {imageLoading && isCurrentImage && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color="#fff" />
              <Text style={styles.loadingText}>加载高清图片中...</Text>
            </View>
          )}
          <Image
            source={{ 
              uri: image.urlLarge || image.urlOriginal || image.url, // 优先使用高清图片
              priority: isCurrentImage ? 'high' : 'normal',
              cachePolicy: 'immutable',
            }}
            style={styles.previewImage}
            contentFit="contain"
            onLoadStart={() => {
              if (isCurrentImage) {
                setImageLoading(true);
              }
            }}
            onLoad={() => {
              if (isCurrentImage) {
                console.log('预览图片加载成功:', image.urlLarge || image.url);
                setImageLoading(false);
              }
            }}
            onError={() => {
              if (isCurrentImage) {
                console.log('预览图片加载失败:', image.urlLarge || image.url);
                setImageLoading(false);
              }
              onImageError?.(image);
            }}
            transition={isCurrentImage ? 200 : 0}
          />
        </ScrollView>
      </View>
    );
  }, [imageLoading, currentImageIndex, onImageError]);

  // 渲染底部指示器
  const renderIndicator = useCallback(() => {
    if (images.length <= 1) return null;
    
    return (
      <View style={styles.indicatorContainer}>
        <View style={styles.indicator}>
          {images.map((_, index) => (
            <View
              key={index}
              style={[
                styles.indicatorDot,
                index === currentImageIndex && styles.activeDot
              ]}
            />
          ))}
        </View>
        <Text style={styles.indicatorText}>
          {currentImageIndex + 1} / {images.length}
        </Text>
      </View>
    );
  }, [currentImageIndex, images.length]);

  // 渲染顶部信息栏
  const renderHeader = useCallback(() => {
    const currentImage = images[currentImageIndex];
    if (!currentImage) return null;

    return (
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.imageTitle} numberOfLines={1}>
            {currentImage.title || `图片 ${currentImageIndex + 1}`}
          </Text>
          <Text style={styles.imageAuthor} numberOfLines={1}>
            {currentImage.author || '未知作者'}
          </Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>
    );
  }, [currentImageIndex, images, handleClose]);

  if (!visible || !images || images.length === 0) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={handleClose}
      statusBarTranslucent={true}
    >
      <StatusBar backgroundColor="rgba(0,0,0,0.9)" barStyle="light-content" />
      <SafeAreaView style={styles.container}>
        {/* 顶部信息栏 */}
        {renderHeader()}
        
        {/* 图片滚动视图 */}
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleScroll}
          style={styles.scrollView}
          contentOffset={{ x: currentIndex * screenWidth, y: 0 }}
          scrollEventThrottle={16}
          removeClippedSubviews={false}
          decelerationRate="fast"
        >
          {images.map((image, index) => renderImage(image, index))}
        </ScrollView>
        
        {/* 底部指示器 */}
        {renderIndicator()}
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerInfo: {
    flex: 1,
    marginLeft: 16,
  },
  imageTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  imageAuthor: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    marginTop: 2,
  },
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    width: screenWidth,
    height: screenHeight - 120, // 减去头部和底部的高度
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: screenHeight - 120,
  },
  previewImage: {
    width: screenWidth,
    height: screenHeight - 120,
    maxWidth: screenWidth,
    maxHeight: screenHeight - 120,
  },
  indicatorContainer: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  indicator: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  indicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#fff',
  },
  indicatorText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 10,
    fontWeight: '500',
  },
});

export default ImagePreview;
