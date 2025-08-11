import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  Image,
  Modal,
  ScrollView,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, CATEGORIES, TEXTS } from '../utils/constants';
import { getMemories, deleteMemory, getCustomCategories } from '../storage/memoryStorage';

const MemoriesListScreen = ({ navigation }) => {
  const [memories, setMemories] = useState([]);
  const [filteredMemories, setFilteredMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDateFilter, setSelectedDateFilter] = useState('all');
  const [allCategories, setAllCategories] = useState(CATEGORIES);

  useEffect(() => {
    loadMemories();
    loadCustomCategories();
    
    // Refresh list when screen comes into focus
    const unsubscribe = navigation.addListener('focus', () => {
      loadMemories();
      loadCustomCategories();
    });

    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    applyFilters();
  }, [memories, selectedCategory, selectedDateFilter]);

  const loadMemories = async () => {
    try {
      const loadedMemories = await getMemories();
      setMemories(loadedMemories);
    } catch (error) {
      console.error('Error loading memories:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCustomCategories = async () => {
    try {
      const customCategories = await getCustomCategories();
      setAllCategories([...CATEGORIES, ...customCategories]);
    } catch (error) {
      console.error('Error loading custom categories:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...memories];

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(memory => memory.category === selectedCategory);
    }

    // Filter by date
    if (selectedDateFilter !== 'all') {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      filtered = filtered.filter(memory => {
        const memoryDate = new Date(memory.date);
        const memoryDay = new Date(memoryDate.getFullYear(), memoryDate.getMonth(), memoryDate.getDate());
        
        switch (selectedDateFilter) {
          case 'today':
            return memoryDay.getTime() === today.getTime();
          case 'thisWeek':
            const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
            return memoryDay >= weekAgo;
          case 'thisMonth':
            return memoryDate.getMonth() === now.getMonth() && memoryDate.getFullYear() === now.getFullYear();
          case 'thisYear':
            return memoryDate.getFullYear() === now.getFullYear();
          default:
            return true;
        }
      });
    }

    setFilteredMemories(filtered);
  };

  const handleDeleteMemory = (memoryId, title) => {
    Alert.alert(
      TEXTS.deleteConfirmTitle,
      TEXTS.deleteConfirmMessage.replace('{title}', title),
      [
        { text: TEXTS.cancel, style: 'cancel' },
        {
          text: TEXTS.delete,
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMemory(memoryId);
              await loadMemories();
            } catch (error) {
              Alert.alert('Error', TEXTS.errorDeleting);
            }
          },
        },
      ]
    );
  };

  const getCategoryLabel = (categoryValue) => {
    const category = allCategories.find(cat => cat.value === categoryValue);
    return category ? category.label : categoryValue;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES');
  };

  const renderAdditionalEntries = (entries) => {
    if (!entries || entries.length === 0) return null;
    
    return (
      <View style={styles.additionalEntriesContainer}>
        {entries.map((entry) => (
          <View key={entry.id} style={styles.additionalEntry}>
            <Text style={styles.additionalEntryLabel}>{entry.label}:</Text>
            <Text style={styles.additionalEntryContent}>{entry.content}</Text>
          </View>
        ))}
      </View>
    );
  };

  const renderMemoryItem = ({ item }) => (
    <View style={styles.memoryCard}>
      <View style={styles.memoryHeader}>
        <View style={styles.memoryInfo}>
          <Text style={styles.memoryTitle}>{item.title}</Text>
          <View style={styles.memoryMeta}>
            <Text style={styles.memoryDate}>{formatDate(item.date)}</Text>
            <Text style={styles.memoryCategory}>{getCategoryLabel(item.category)}</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteMemory(item.id, item.title)}
        >
          <Text style={styles.deleteButtonText}>×</Text>
        </TouchableOpacity>
      </View>
      
      {item.notes && (
        <Text style={styles.memoryNotes} numberOfLines={3}>
          {item.notes}
        </Text>
      )}
      
      {renderAdditionalEntries(item.additionalEntries)}
      
      {item.image && (
        <Image source={{ uri: item.image }} style={styles.memoryImage} />
      )}
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateTitle}>{TEXTS.noMemoriesTitle}</Text>
      <Text style={styles.emptyStateText}>
        {TEXTS.noMemoriesText}
      </Text>
      <TouchableOpacity
        style={styles.addFirstButton}
        onPress={() => navigation.navigate('AddMemory')}
      >
        <Text style={styles.addFirstButtonText}>{TEXTS.addFirstButton}</Text>
      </TouchableOpacity>
    </View>
  );

  const renderFilterModal = () => (
    <Modal
      visible={showFilters}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowFilters(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{TEXTS.filterTitle}</Text>
            <TouchableOpacity
              style={styles.closeModalButton}
              onPress={() => setShowFilters(false)}
            >
              <Text style={styles.closeModalText}>×</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalScrollView} showsVerticalScrollIndicator={false}>
            <Text style={styles.modalSubtitle}>{TEXTS.filterByCategory}</Text>
            <View style={styles.filterPickerContainer}>
              <TouchableOpacity
                style={[
                  styles.filterOption,
                  selectedCategory === 'all' && styles.filterOptionSelected
                ]}
                onPress={() => setSelectedCategory('all')}
              >
                <Text style={[
                  styles.filterOptionText,
                  selectedCategory === 'all' && styles.filterOptionTextSelected
                ]}>
                  {TEXTS.allCategories}
                </Text>
              </TouchableOpacity>
              {allCategories.map((cat) => (
                <TouchableOpacity
                  key={cat.value}
                  style={[
                    styles.filterOption,
                    selectedCategory === cat.value && styles.filterOptionSelected
                  ]}
                  onPress={() => setSelectedCategory(cat.value)}
                >
                  <Text style={[
                    styles.filterOptionText,
                    selectedCategory === cat.value && styles.filterOptionTextSelected
                  ]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            <Text style={styles.modalSubtitle}>{TEXTS.filterByDate}</Text>
            <View style={styles.filterPickerContainer}>
              {[
                { value: 'all', label: TEXTS.allDates },
                { value: 'today', label: TEXTS.today },
                { value: 'thisWeek', label: TEXTS.thisWeek },
                { value: 'thisMonth', label: TEXTS.thisMonth },
                { value: 'thisYear', label: TEXTS.thisYear },
              ].map((dateFilter) => (
                <TouchableOpacity
                  key={dateFilter.value}
                  style={[
                    styles.filterOption,
                    selectedDateFilter === dateFilter.value && styles.filterOptionSelected
                  ]}
                  onPress={() => setSelectedDateFilter(dateFilter.value)}
                >
                  <Text style={[
                    styles.filterOptionText,
                    selectedDateFilter === dateFilter.value && styles.filterOptionTextSelected
                  ]}>
                    {dateFilter.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            <TouchableOpacity
              style={styles.applyFilterButton}
              onPress={() => setShowFilters(false)}
            >
              <Text style={styles.applyFilterText}>Aplicar Filtros</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{TEXTS.memoriesTitle}</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => setShowFilters(true)}
          >
            <Text style={styles.filterButtonText}>🔍</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('AddMemory')}
          >
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>{TEXTS.loadingText}</Text>
        </View>
      ) : (
        <FlatList
          data={filteredMemories}
          renderItem={renderMemoryItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmptyState}
        />
      )}

      {renderFilterModal()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    flex: 1,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterButton: {
    backgroundColor: COLORS.secondary,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  filterButtonText: {
    fontSize: 16,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: COLORS.surface,
    fontSize: 20,
    fontWeight: 'bold',
  },
  listContainer: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  memoryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    shadowColor: COLORS.text,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  memoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  memoryInfo: {
    flex: 1,
  },
  memoryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  memoryMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  memoryDate: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginRight: SPACING.md,
  },
  memoryCategory: {
    fontSize: 12,
    color: COLORS.primary,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    overflow: 'hidden',
  },
  memoryNotes: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  additionalEntriesContainer: {
    marginBottom: SPACING.sm,
  },
  additionalEntry: {
    flexDirection: 'row',
    marginBottom: SPACING.xs,
  },
  additionalEntryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginRight: SPACING.xs,
  },
  additionalEntryContent: {
    fontSize: 12,
    color: COLORS.text,
    flex: 1,
  },
  memoryImage: {
    width: '100%',
    height: 150,
    borderRadius: BORDER_RADIUS.md,
  },
  deleteButton: {
    backgroundColor: COLORS.error,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xl * 2,
  },
  emptyStateTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  emptyStateText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.xl,
    paddingHorizontal: SPACING.lg,
  },
  addFirstButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.lg,
  },
  addFirstButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    width: '85%',
    maxHeight: '75%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    flex: 1,
  },
  closeModalButton: {
    backgroundColor: COLORS.error,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeModalText: {
    color: COLORS.surface,
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalScrollView: {
    padding: SPACING.lg,
  },
  modalSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  filterPickerContainer: {
    marginBottom: SPACING.lg,
  },
  filterOption: {
    backgroundColor: COLORS.background,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
  },
  filterOptionSelected: {
    backgroundColor: COLORS.primary,
  },
  filterOptionText: {
    fontSize: 16,
    color: COLORS.text,
  },
  filterOptionTextSelected: {
    color: COLORS.surface,
    fontWeight: '600',
  },
  applyFilterButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  applyFilterText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MemoriesListScreen; 