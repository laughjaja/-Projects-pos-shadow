/**
 * POS Shadow v1 – State Store
 * 
 * React Context-based state management for products, layouts, and mode.
 * Persists to localStorage for session continuity.
 */

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { SEED_PRODUCTS, CATEGORIES } from './seedData';

// ============================================
// INITIAL STATE
// ============================================

// Generate empty 4x6 grid for each category
function generateEmptyLayout() {
    const layouts = {};
    CATEGORIES.forEach(cat => {
        layouts[cat.id] = Array(24).fill(null).map((_, index) => ({
            position: index,
            productId: null,
            tileType: 'empty' // 'empty' | 'product' | 'action'
        }));
    });
    return layouts;
}

const INITIAL_STATE = {
    mode: 'builder', // 'builder' | 'runtime'
    activeCategory: 'espresso',
    products: {},
    layouts: generateEmptyLayout(),
    selectedTile: null,
    selectedProduct: null
};

// ============================================
// ACTIONS
// ============================================

const ActionTypes = {
    SET_MODE: 'SET_MODE',
    SET_CATEGORY: 'SET_CATEGORY',
    ADD_PRODUCT: 'ADD_PRODUCT',
    UPDATE_PRODUCT: 'UPDATE_PRODUCT',
    DELETE_PRODUCT: 'DELETE_PRODUCT',
    ASSIGN_TILE: 'ASSIGN_TILE',
    CLEAR_TILE: 'CLEAR_TILE',
    SELECT_TILE: 'SELECT_TILE',
    SELECT_PRODUCT: 'SELECT_PRODUCT',
    LOAD_STATE: 'LOAD_STATE',
    RESET_STATE: 'RESET_STATE'
};

// ============================================
// REDUCER
// ============================================

function reducer(state, action) {
    switch (action.type) {
        case ActionTypes.SET_MODE:
            return { ...state, mode: action.payload, selectedTile: null };

        case ActionTypes.SET_CATEGORY:
            return { ...state, activeCategory: action.payload, selectedTile: null };

        case ActionTypes.ADD_PRODUCT: {
            const product = action.payload;
            return {
                ...state,
                products: { ...state.products, [product.id]: product }
            };
        }

        case ActionTypes.UPDATE_PRODUCT: {
            const { id, updates } = action.payload;
            return {
                ...state,
                products: {
                    ...state.products,
                    [id]: { ...state.products[id], ...updates }
                }
            };
        }

        case ActionTypes.DELETE_PRODUCT: {
            const { [action.payload]: removed, ...remainingProducts } = state.products;
            // Also clear any tiles referencing this product
            const newLayouts = { ...state.layouts };
            Object.keys(newLayouts).forEach(catId => {
                newLayouts[catId] = newLayouts[catId].map(tile =>
                    tile.productId === action.payload
                        ? { ...tile, productId: null, tileType: 'empty' }
                        : tile
                );
            });
            return { ...state, products: remainingProducts, layouts: newLayouts };
        }

        case ActionTypes.ASSIGN_TILE: {
            const { category, position, productId, tileType } = action.payload;
            const newLayouts = { ...state.layouts };
            newLayouts[category] = [...newLayouts[category]];
            newLayouts[category][position] = {
                position,
                productId,
                tileType: tileType || 'product'
            };
            return { ...state, layouts: newLayouts, selectedTile: null };
        }

        case ActionTypes.CLEAR_TILE: {
            const { category, position } = action.payload;
            const newLayouts = { ...state.layouts };
            newLayouts[category] = [...newLayouts[category]];
            newLayouts[category][position] = {
                position,
                productId: null,
                tileType: 'empty'
            };
            return { ...state, layouts: newLayouts };
        }

        case ActionTypes.SELECT_TILE:
            return { ...state, selectedTile: action.payload };

        case ActionTypes.SELECT_PRODUCT:
            return { ...state, selectedProduct: action.payload };

        case ActionTypes.LOAD_STATE:
            return { ...INITIAL_STATE, ...action.payload };

        case ActionTypes.RESET_STATE:
            return INITIAL_STATE;

        default:
            return state;
    }
}

// ============================================
// CONTEXT
// ============================================

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
    const [state, dispatch] = useReducer(reducer, INITIAL_STATE);

    // Load from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem('pos-shadow-v1-state');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                dispatch({ type: ActionTypes.LOAD_STATE, payload: parsed });
            } catch (e) {
                console.error('Failed to load saved state:', e);
            }
        } else {
            // Seed initial products
            const seededProducts = {};
            SEED_PRODUCTS.forEach(p => {
                seededProducts[p.id] = p;
            });
            dispatch({ type: ActionTypes.LOAD_STATE, payload: { products: seededProducts } });
        }
    }, []);

    // Persist to localStorage on change
    useEffect(() => {
        const toSave = {
            mode: state.mode,
            activeCategory: state.activeCategory,
            products: state.products,
            layouts: state.layouts
        };
        localStorage.setItem('pos-shadow-v1-state', JSON.stringify(toSave));
    }, [state.mode, state.activeCategory, state.products, state.layouts]);

    return (
        <StoreContext.Provider value={{ state, dispatch, ActionTypes }}>
            {children}
        </StoreContext.Provider>
    );
}

export function useStore() {
    const context = useContext(StoreContext);
    if (!context) {
        throw new Error('useStore must be used within a StoreProvider');
    }
    return context;
}

// Helper hooks
export function useMode() {
    const { state, dispatch, ActionTypes } = useStore();
    return {
        mode: state.mode,
        isBuilder: state.mode === 'builder',
        isRuntime: state.mode === 'runtime',
        setMode: (mode) => dispatch({ type: ActionTypes.SET_MODE, payload: mode }),
        toggleMode: () => dispatch({
            type: ActionTypes.SET_MODE,
            payload: state.mode === 'builder' ? 'runtime' : 'builder'
        })
    };
}

export function useProducts() {
    const { state, dispatch, ActionTypes } = useStore();
    return {
        products: state.products,
        productList: Object.values(state.products),
        selectedProduct: state.selectedProduct,
        addProduct: (product) => dispatch({ type: ActionTypes.ADD_PRODUCT, payload: product }),
        updateProduct: (id, updates) => dispatch({
            type: ActionTypes.UPDATE_PRODUCT,
            payload: { id, updates }
        }),
        deleteProduct: (id) => dispatch({ type: ActionTypes.DELETE_PRODUCT, payload: id }),
        selectProduct: (id) => dispatch({ type: ActionTypes.SELECT_PRODUCT, payload: id })
    };
}

export function useLayout() {
    const { state, dispatch, ActionTypes } = useStore();
    return {
        layouts: state.layouts,
        activeCategory: state.activeCategory,
        currentLayout: state.layouts[state.activeCategory] || [],
        selectedTile: state.selectedTile,
        setCategory: (cat) => dispatch({ type: ActionTypes.SET_CATEGORY, payload: cat }),
        assignTile: (category, position, productId, tileType) => dispatch({
            type: ActionTypes.ASSIGN_TILE,
            payload: { category, position, productId, tileType }
        }),
        clearTile: (category, position) => dispatch({
            type: ActionTypes.CLEAR_TILE,
            payload: { category, position }
        }),
        selectTile: (tile) => dispatch({ type: ActionTypes.SELECT_TILE, payload: tile })
    };
}
