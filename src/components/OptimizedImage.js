import React from 'react';
import { Image } from 'expo-image';

const OptimizedImage = ({ 
  source, 
  style,
  resizeMode = 'cover',
  priority = 'normal',
  cache = 'immutable',
  onLoad,
  onError,
  ...props 
}) => {
  return (
    <Image
      source={{
        uri: source.uri,
        priority,   
        cachePolicy: cache,
      }}
      style={style}
      contentFit={resizeMode}
      onLoad={onLoad}
      onError={onError}
      transition={200}
      {...props}
    />
  );
};

export default OptimizedImage;
