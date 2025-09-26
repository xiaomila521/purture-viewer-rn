import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const ApiStatusIndicator = ({ 
  apiSource, 
  onSwitchApi, 
  isLoading, 
  error 
}) => {
  return (
    <View style={styles.container}>
      {/* <View style={styles.statusContainer}> */}
        {/* <View style={styles.statusInfo}>
          <Text style={styles.apiText}>API: {apiSource}</Text>
          {isLoading && (
            <Text style={styles.loadingText}>加载中...</Text>
          )}
          {error && (
            <Text style={styles.errorText}>加载失败</Text>
          )}
        </View> */}
        
        {/* <TouchableOpacity 
          style={styles.switchButton} 
          onPress={onSwitchApi}
          disabled={isLoading}
        >
          <Text style={styles.switchButtonText}>切换</Text>
        </TouchableOpacity> */}
      {/* </View> */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusInfo: {
    flex: 1,
  },
  apiText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  loadingText: {
    color: '#4CAF50',
    fontSize: 12,
    marginTop: 2,
  },
  errorText: {
    color: '#F44336',
    fontSize: 12,
    marginTop: 2,
  },
  switchButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  switchButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
});

export default ApiStatusIndicator;
