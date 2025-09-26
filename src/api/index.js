// API服务 - 获取网络图片数据
// 使用Pexels API获取高质量图片
const IMAGE_API = {
  name: "pexels",
  baseUrl: "https://api.pexels.com/v1/search",
  apiKey: "YOUR_PEXELS_API_KEY", // 请替换为你的Pexels API密钥
  headers: {
    'Authorization': 'XMG9NFTLOcDqQqY4bG5BNxSBHaRJnU04UhPI2LCs3WYdW4yVk61VnUIO', // 请替换为你的Pexels API密钥
    'Content-Type': 'application/json',
    'User-Agent': 'PurtureViewer/1.0'
  }
};

// 获取当前API
const getCurrentApi = () => IMAGE_API;

// 预检查图片是否可用
const checkImageAvailability = async (url) => {
  try {
    const response = await fetch(url, { method: 'HEAD' });
    return response.ok;
  } catch {
    return false;
  }
};

// 获取图片列表 - 使用Pexels API
export const getImages = async (page = 1, limit = 20) => {
  try {
    const currentApi = getCurrentApi();
    
    // 构建请求URL
    const searchQuery = 'phone'; // 搜索关键词
    const url = `${currentApi.baseUrl}?query=${searchQuery}&per_page=${limit}&page=${page}`;
    
    console.log('请求Pexels API:', url);
    
    // 发送请求，包含请求头
    const response = await fetch(url, {
      method: 'GET',
      headers: currentApi.headers,
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('Pexels API响应:', data);
    
    // 处理Pexels API返回的数据
    const images = data.photos.map((photo, index) => ({
      id: photo.id,
      url: photo.src.medium, // 瀑布流使用中等尺寸图片
      urlLarge: photo.src.large, // 预览使用大尺寸图片
      urlOriginal: photo.src.original, // 原始尺寸图片
      width: photo.width,
      height: photo.height,
      author: photo.photographer,
      title: `Photo by ${photo.photographer}`,
      apiSource: currentApi.name,
    }));
    
    return {
      success: true,
      data: images,
      page: page,
      hasMore: data.next_page !== null,
      apiSource: currentApi.name,
    };
  } catch (error) {
    console.error('获取图片失败:', error);
    
    return {
      success: false,
      error: error.message,
      data: [],
    };
  }
};

// 手动切换API (现在只有一个API，所以返回当前API信息)
export const switchApi = () => {
  console.log('当前只有一个API，无法切换');
  return getCurrentApi().name;
};

// 获取当前API信息
export const getCurrentApiInfo = () => {
  return {
    name: getCurrentApi().name,
    baseUrl: getCurrentApi().baseUrl,
    index: 0,
    total: 1,
  };
};

// 获取所有可用的API
export const getAllApis = () => {
  return [{
    ...getCurrentApi(),
    index: 0,
    isCurrent: true,
  }];
};

