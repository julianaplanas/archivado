import AsyncStorage from '@react-native-async-storage/async-storage';

const MEMORIES_KEY = '@archivado_memories';
const USER_ID_KEY = '@archivado_user_id';
const CUSTOM_CATEGORIES_KEY = '@archivado_custom_categories';

// Generate a unique user ID for this device
const generateUserId = () => {
  return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
};

export const getUserId = async () => {
  try {
    let userId = await AsyncStorage.getItem(USER_ID_KEY);
    if (!userId) {
      userId = generateUserId();
      await AsyncStorage.setItem(USER_ID_KEY, userId);
    }
    return userId;
  } catch (error) {
    console.error('Error getting user ID:', error);
    return generateUserId();
  }
};

export const getCustomCategories = async () => {
  try {
    const categories = await AsyncStorage.getItem(CUSTOM_CATEGORIES_KEY);
    return categories ? JSON.parse(categories) : [];
  } catch (error) {
    console.error('Error getting custom categories:', error);
    return [];
  }
};

export const addCustomCategory = async (categoryName) => {
  try {
    const existingCategories = await getCustomCategories();
    const newCategory = {
      label: categoryName,
      value: categoryName.toLowerCase().replace(/\s+/g, '_'),
    };
    
    // Check if category already exists
    const exists = existingCategories.some(cat => cat.value === newCategory.value);
    if (exists) {
      throw new Error('Category already exists');
    }
    
    const updatedCategories = [...existingCategories, newCategory];
    await AsyncStorage.setItem(CUSTOM_CATEGORIES_KEY, JSON.stringify(updatedCategories));
    return newCategory;
  } catch (error) {
    console.error('Error adding custom category:', error);
    throw error;
  }
};

export const saveMemory = async (memory) => {
  try {
    const userId = await getUserId();
    const existingMemories = await getMemories();
    const newMemory = {
      ...memory,
      id: Date.now().toString(),
      userId,
      createdAt: new Date().toISOString(),
    };
    const updatedMemories = [newMemory, ...existingMemories];
    await AsyncStorage.setItem(MEMORIES_KEY, JSON.stringify(updatedMemories));
    return newMemory;
  } catch (error) {
    console.error('Error saving memory:', error);
    throw error;
  }
};

export const updateMemory = async (memoryId, updatedMemory) => {
  try {
    const userId = await getUserId();
    const existingMemories = await getMemories();
    
    const memoryIndex = existingMemories.findIndex(memory => memory.id === memoryId && memory.userId === userId);
    
    if (memoryIndex === -1) {
      throw new Error('Memory not found');
    }
    
    const updatedMemories = [...existingMemories];
    updatedMemories[memoryIndex] = {
      ...updatedMemories[memoryIndex],
      ...updatedMemory,
      updatedAt: new Date().toISOString(),
    };
    
    await AsyncStorage.setItem(MEMORIES_KEY, JSON.stringify(updatedMemories));
    return updatedMemories[memoryIndex];
  } catch (error) {
    console.error('Error updating memory:', error);
    throw error;
  }
};

export const getMemories = async () => {
  try {
    const userId = await getUserId();
    const memories = await AsyncStorage.getItem(MEMORIES_KEY);
    const allMemories = memories ? JSON.parse(memories) : [];
    return allMemories.filter(memory => memory.userId === userId);
  } catch (error) {
    console.error('Error getting memories:', error);
    return [];
  }
};

export const deleteMemory = async (memoryId) => {
  try {
    const userId = await getUserId();
    const existingMemories = await getMemories();
    const filteredMemories = existingMemories.filter(memory => memory.id !== memoryId);
    await AsyncStorage.setItem(MEMORIES_KEY, JSON.stringify(filteredMemories));
  } catch (error) {
    console.error('Error deleting memory:', error);
    throw error;
  }
};

export const exportMemories = async () => {
  try {
    const memories = await getMemories();
    const customCategories = await getCustomCategories();
    const userId = await getUserId();
    
    return {
      memories,
      customCategories,
      userId,
      exportDate: new Date().toISOString(),
      version: '1.0',
    };
  } catch (error) {
    console.error('Error exporting memories:', error);
    throw error;
  }
};

export const importMemories = async (importData) => {
  try {
    const currentUserId = await getUserId();
    const existingMemories = await getMemories();
    
    // Filter out memories that already exist (by ID)
    const existingIds = new Set(existingMemories.map(memory => memory.id));
    const newMemories = importData.memories.filter(memory => !existingIds.has(memory.id));
    
    // Update user ID for imported memories
    const updatedMemories = newMemories.map(memory => ({
      ...memory,
      userId: currentUserId,
    }));
    
    // Import custom categories
    if (importData.customCategories) {
      const currentCategories = await getCustomCategories();
      const newCategories = importData.customCategories.filter(category => 
        !currentCategories.some(existing => existing.value === category.value)
      );
      
      if (newCategories.length > 0) {
        const updatedCategories = [...currentCategories, ...newCategories];
        await AsyncStorage.setItem(CUSTOM_CATEGORIES_KEY, JSON.stringify(updatedCategories));
      }
    }
    
    // Save imported memories
    const allMemories = [...existingMemories, ...updatedMemories];
    await AsyncStorage.setItem(MEMORIES_KEY, JSON.stringify(allMemories));
    
    return {
      importedMemories: updatedMemories.length,
      totalMemories: allMemories.length,
    };
  } catch (error) {
    console.error('Error importing memories:', error);
    throw error;
  }
}; 