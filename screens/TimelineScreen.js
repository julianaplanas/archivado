import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  SectionList,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, TEXTS } from '../utils/constants';
import { getMemories, deleteMemory, getCustomCategories } from '../storage/memoryStorage';

const TimelineScreen = ({ navigation }) => {
  const [memories, setMemories] = useState([]);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [allCategories, setAllCategories] = useState([]);

  useEffect(() => {
    loadMemories();
    loadCustomCategories();
    
    const unsubscribe = navigation.addListener('focus', () => {
      loadMemories();
      loadCustomCategories();
    });

    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    if (memories.length > 0) {
      organizeMemoriesByDate();
    }
  }, [memories]);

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
      setAllCategories(customCategories);
    } catch (error) {
      console.error('Error loading custom categories:', error);
    }
  };

  const organizeMemoriesByDate = () => {
    const grouped = memories.reduce((acc, memory) => {
      const date = new Date(memory.date);
      const dateKey = date.toDateString();
      
      if (!acc[dateKey]) {
        acc[dateKey] = {
          title: formatDateHeader(date),
          data: [],
          date: date,
          dateKey: dateKey,
        };
      }
      acc[dateKey].data.push(memory);
      return acc;
    }, {});

    const sortedSections = Object.values(grouped).sort((a, b) => b.date - a.date);
    setSections(sortedSections);
  };

  const formatDateHeader = (date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Hoy';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Ayer';
    } else {
      return date.toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    }
  };

  const getCategoryLabel = (categoryValue) => {
    const category = allCategories.find(cat => cat.value === categoryValue);
    return category ? category.label : categoryValue;
  };

  const handleDatePress = (section) => {
    navigation.navigate('DateGrid', {
      date: section.date.toISOString(), // Convert Date to string for serialization
      dateKey: section.dateKey,
      memories: section.data,
      dateTitle: section.title,
    });
  };

  const renderDateSection = ({ section }) => (
    <TouchableOpacity
      style={styles.dateSection}
      onPress={() => handleDatePress(section)}
      activeOpacity={0.8}
    >
      <View style={styles.dateHeader}>
        <View style={styles.dateInfo}>
          <Text style={styles.dateTitle}>{section.title}</Text>
          <Text style={styles.memoryCount}>
            {section.data.length} {section.data.length === 1 ? 'recuerdo' : 'recuerdos'}
          </Text>
        </View>
        <View style={styles.datePreview}>
          {section.data.slice(0, 3).map((memory, index) => (
            <View key={memory.id} style={styles.previewItem}>
              <Text style={styles.previewTitle} numberOfLines={1}>
                {memory.title}
              </Text>
              <View style={styles.previewCategory}>
                <Text style={styles.previewCategoryText}>
                  {getCategoryLabel(memory.category)}
                </Text>
              </View>
            </View>
          ))}
          {section.data.length > 3 && (
            <Text style={styles.moreText}>+{section.data.length - 3} más</Text>
          )}
        </View>
      </View>
      <View style={styles.timelineConnector} />
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Text style={styles.emptyIconText}>📅</Text>
      </View>
      <Text style={styles.emptyStateTitle}>Tu línea de tiempo está vacía</Text>
      <Text style={styles.emptyStateText}>
        Comienza agregando recuerdos para crear tu historia personal
      </Text>
      <TouchableOpacity
        style={styles.addFirstButton}
        onPress={() => navigation.navigate('AddMemory')}
      >
        <Text style={styles.addFirstButtonText}>Agregar Primer Recuerdo</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Cargando tu línea de tiempo...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Línea de Tiempo</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('AddMemory')}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {memories.length === 0 ? (
        renderEmptyState()
      ) : (
        <SectionList
          sections={sections}
          renderItem={() => null}
          renderSectionHeader={renderDateSection}
          keyExtractor={(item, index) => item.id + index}
          contentContainerStyle={styles.timelineContainer}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled={false}
        />
      )}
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
  },
  addButton: {
    backgroundColor: COLORS.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: COLORS.surface,
    fontSize: 24,
    fontWeight: 'bold',
  },
  timelineContainer: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xl * 2,
  },
  dateSection: {
    marginBottom: SPACING.xl,
    position: 'relative',
  },
  dateHeader: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    shadowColor: COLORS.text,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  dateInfo: {
    marginBottom: SPACING.md,
  },
  dateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    textTransform: 'capitalize',
  },
  memoryCount: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  datePreview: {
    gap: SPACING.sm,
  },
  previewItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.xs,
  },
  previewTitle: {
    fontSize: 14,
    color: COLORS.text,
    flex: 1,
    marginRight: SPACING.sm,
  },
  previewCategory: {
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  previewCategoryText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  moreText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  timelineConnector: {
    position: 'absolute',
    left: 20,
    top: '100%',
    width: 2,
    height: SPACING.xl,
    backgroundColor: COLORS.border,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    shadowColor: COLORS.text,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  emptyIconText: {
    fontSize: 40,
  },
  emptyStateTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  emptyStateText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.xl,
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
});

export default TimelineScreen; 