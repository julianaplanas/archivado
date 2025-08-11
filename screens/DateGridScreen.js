import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Alert,
  Image,
  Animated,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, TEXTS } from '../utils/constants';
import { deleteMemory, getCustomCategories } from '../storage/memoryStorage';

const DateGridScreen = ({ navigation, route }) => {
  const { date, dateKey, memories: initialMemories, dateTitle } = route.params;
  const [memories, setMemories] = useState(initialMemories);
  const [allCategories, setAllCategories] = useState([]);
  const [fadeAnim] = useState(new Animated.Value(0));
  const scaleAnims = useRef({});

  useEffect(() => {
    loadCustomCategories();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  // Update memories when route params change
  useEffect(() => {
    setMemories(initialMemories);
  }, [initialMemories]);

  const loadCustomCategories = async () => {
    try {
      const customCategories = await getCustomCategories();
      setAllCategories(customCategories);
    } catch (error) {
      console.error('Error loading custom categories:', error);
    }
  };

  const getCategoryLabel = (categoryValue) => {
    const category = allCategories.find(cat => cat.value === categoryValue);
    return category ? category.label : categoryValue;
  };

  const handleDeleteMemory = (memoryId, title) => {
    Alert.alert(
      'Eliminar Recuerdo',
      `¿Estás seguro de que quieres eliminar "${title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMemory(memoryId);
              // Remove the memory from the local state to update the UI immediately
              const updatedMemories = memories.filter(memory => memory.id !== memoryId);
              setMemories(updatedMemories);
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el recuerdo');
            }
          }
        }
      ]
    );
  };

  const handleMemoryPress = (memory) => {
    navigation.navigate('MemoryDetail', { memory });
  };

  const renderAdditionalEntries = (entries) => {
    if (!entries || entries.length === 0) return null;

    return (
      <View style={styles.additionalEntries}>
        {entries.slice(0, 2).map((entry, index) => (
          <Text key={index} style={styles.additionalEntry} numberOfLines={1}>
            {entry.label}: {entry.content}
          </Text>
        ))}
        {entries.length > 2 && (
          <Text style={styles.moreEntries}>+{entries.length - 2} más</Text>
        )}
      </View>
    );
  };

  const renderMemoryCard = ({ item, index }) => {
    // Create animated value for this card if it doesn't exist
    if (!scaleAnims.current[item.id]) {
      scaleAnims.current[item.id] = new Animated.Value(0.8);
      
      // Start animation after a delay
      setTimeout(() => {
        Animated.spring(scaleAnims.current[item.id], {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }).start();
      }, index * 100);
    }

    return (
      <Animated.View style={[styles.memoryCard, { transform: [{ scale: scaleAnims.current[item.id] }] }]}>
        <TouchableOpacity
          style={styles.cardContent}
          onPress={() => handleMemoryPress(item)}
          activeOpacity={0.8}
        >
          {/* Delete Button */}
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteMemory(item.id, item.title)}
          >
            <Text style={styles.deleteButtonText}>×</Text>
          </TouchableOpacity>

          {/* Category Tag */}
          <View style={styles.categoryTag}>
            <Text style={styles.categoryText}>{getCategoryLabel(item.category)}</Text>
          </View>

          {/* Title */}
          <Text style={styles.memoryTitle} numberOfLines={2}>
            {item.title}
          </Text>

          {/* Notes */}
          {item.notes && (
            <Text style={styles.memoryNotes} numberOfLines={2}>
              {item.notes}
            </Text>
          )}

          {/* Additional Entries */}
          {renderAdditionalEntries(item.additionalEntries)}

          {/* Image */}
          {item.image && (
            <Image source={{ uri: item.image }} style={styles.memoryImage} />
          )}
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>No hay recuerdos para este día</Text>
      <Text style={styles.emptyText}>
        Agrega un recuerdo para comenzar a construir tu línea de tiempo
      </Text>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('CategorySelection')}
      >
        <Text style={styles.addButtonText}>Agregar Recuerdo</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>{dateTitle}</Text>
          <Text style={styles.headerSubtitle}>
            {memories.length} {memories.length === 1 ? 'recuerdo' : 'recuerdos'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('CategorySelection')}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </Animated.View>

      <FlatList
        data={memories}
        renderItem={renderMemoryCard}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.gridContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
      />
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
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: 20,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  headerInfo: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: COLORS.surface,
    fontSize: 24,
    fontWeight: 'bold',
  },
  gridContainer: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xl * 2,
  },
  row: {
    justifyContent: 'space-between',
  },
  memoryCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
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
  cardContent: {
    padding: SPACING.md,
    position: 'relative',
  },
  deleteButton: {
    position: 'absolute',
    top: SPACING.xs,
    right: SPACING.xs,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.error,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  deleteButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: 'bold',
  },
  categoryTag: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    alignSelf: 'flex-start',
    marginBottom: SPACING.sm,
  },
  categoryText: {
    color: COLORS.surface,
    fontSize: 10,
    fontWeight: '600',
  },
  memoryTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
    lineHeight: 18,
  },
  memoryNotes: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    lineHeight: 16,
  },
  additionalEntries: {
    marginBottom: SPACING.sm,
  },
  additionalEntry: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  moreEntries: {
    fontSize: 10,
    color: COLORS.primary,
    fontStyle: 'italic',
  },
  memoryImage: {
    width: '100%',
    height: 80,
    borderRadius: BORDER_RADIUS.sm,
    marginTop: SPACING.sm,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.xl,
  },
});

export default DateGridScreen; 