# 🎯 Angular Signals & TypeScript Methods - Complete Guide

## 📚 Table of Contents
1. [Introduction to Signals](#introduction-to-signals)
2. [Signal Basics](#signal-basics)
3. [Creating and Reading Signals](#creating-and-reading-signals)
4. [Signal Methods Deep Dive](#signal-methods-deep-dive)
5. [TypeScript Methods with Signals](#typescript-methods-with-signals)
6. [Practical Examples](#practical-examples)
7. [Best Practices](#best-practices)
8. [Common Mistakes](#common-mistakes)
9. [Performance Tips](#performance-tips)

---

## Introduction to Signals

### What are Signals?

**Signals** are a new primitive in Angular (introduced in Angular 16) that represent a value that can change over time. They are the foundation for fine-grained reactivity in Angular applications.

### Why Signals Matter

```
Before Signals (Traditional Approach):
Component → Service → Observable → Subscribe → Update Template
                                      ↑
                                   Manual updates,
                                   Memory leaks risks

With Signals (Modern Approach):
Component → Signal → Automatic Reactivity → Template Updates
                     (Fine-grained)
```

### Key Features of Signals

| Feature | Description | Benefit |
|---------|-------------|---------|
| **Reactive** | Automatically notifies consumers when value changes | Less boilerplate code |
| **Performance** | Only updates what changed (fine-grained reactivity) | Better performance |
| **Type-Safe** | Full TypeScript support with generics | Fewer runtime errors |
| **Simple API** | Straightforward methods to create and update | Easy to learn |
| **No Dependencies** | Works without RxJS | Simpler mental model |

---

## Signal Basics

### Why We Need Signals

#### Problem Without Signals:
```typescript
// ❌ Traditional Approach with Variables
export class ProductComponent {
  products: Product[] = [];  // Plain array
  filteredProducts: Product[] = [];
  
  constructor(private service: ProductService) {}
  
  ngOnInit() {
    this.service.getProducts().subscribe(data => {
      this.products = data;  // Manual update
      this.filteredProducts = data;  // Manual update
      // ⚠️ If Component is destroyed, subscription still exists → Memory Leak
    });
  }
}
```

**Issues:**
- 🔴 Memory leaks from subscriptions
- 🔴 Manual updates required
- 🔴 Complex state management
- 🔴 Difficult to track state changes

#### Solution With Signals:
```typescript
// ✅ With Signals
export class ProductComponent {
  products = signal<Product[]>([]);
  filteredProducts = signal<Product[]>([]);
  
  constructor(private service: ProductService) {}
  
  ngOnInit() {
    this.service.getProducts().subscribe(data => {
      this.products.set(data);  // Automatic reactivity
      this.filteredProducts.set(data);
    });
    // ✅ Automatic cleanup, no memory leaks
  }
}
```

**Benefits:**
- ✅ Automatic dependency tracking
- ✅ Minimal re-renders
- ✅ Clean and readable code
- ✅ Better performance

---

## Creating and Reading Signals

### Creating a Signal

#### Basic Syntax:
```typescript
const signal_name = signal<Type>(initialValue);
```

#### Examples:

```typescript
// 1. String Signal
const name = signal<string>('Ahmed');

// 2. Number Signal
const count = signal<number>(0);

// 3. Boolean Signal
const isLoading = signal<boolean>(false);

// 4. Array Signal
const items = signal<string[]>([]);

// 5. Object Signal
const user = signal<User>({ id: 1, name: 'Ahmed' });

// 6. Complex Type Signal
const products = signal<Product[]>([
  { id: 1, name: 'Phone', price: 999 },
  { id: 2, name: 'Laptop', price: 1999 }
]);

// 7. Union Type Signal
const status = signal<'loading' | 'success' | 'error'>('loading');

// 8. Generic Signal
const data = signal<T>(initialValue);  // Works with any type T
```

### Reading a Signal Value

#### Method 1: Function Call Syntax (Most Common)
```typescript
const name = signal<string>('Ahmed');

// To read the value, call it as a function
console.log(name());  // Output: 'Ahmed'

const age = signal<number>(25);
console.log(age());  // Output: 25
```

#### Method 2: In Templates (Automatic)
```html
<!-- Templates automatically unwrap signals -->
<h1>{{ name() }}</h1>
<!-- OR without parentheses (Angular handles it) -->
<h1>{{ name }}</h1>
```

#### Method 3: In Component Class
```typescript
export class ProductComponent {
  products = signal<Product[]>([
    { id: 1, name: 'Phone' },
    { id: 2, name: 'Laptop' }
  ]);
  
  displayProducts() {
    const currentProducts = this.products();
    console.log(currentProducts);
    // Output: [{ id: 1, name: 'Phone' }, { id: 2, name: 'Laptop' }]
  }
}
```

---

## Signal Methods Deep Dive

### 1. `.set()` - Set a New Value

**Purpose**: Replace the entire signal value with a new value.

#### Syntax:
```typescript
signal.set(newValue);
```

#### When to Use:
- Replace entire state
- Initialize signal after async operation
- Reset to default state

#### Examples:

```typescript
// Example 1: Setting a simple value
const count = signal<number>(0);
count.set(5);
console.log(count());  // Output: 5

count.set(10);
console.log(count());  // Output: 10

// Example 2: Setting an array
const items = signal<string[]>([]);
items.set(['Apple', 'Banana', 'Orange']);
console.log(items());  // Output: ['Apple', 'Banana', 'Orange']

// Example 3: Setting after API call
products = signal<Product[]>([]);

loadProducts() {
  this.apiService.getProducts().subscribe(data => {
    this.products.set(data);  // Replace entire array
  });
}

// Example 4: Resetting to default
resetFilters() {
  this.filteredProducts.set([]);
  this.searchTerm.set('');
  this.selectedCategory.set('all');
}
```

#### ⚠️ Important Considerations:

```typescript
const user = signal<User>({ id: 1, name: 'Ahmed' });

// ❌ Wrong: Modifying then setting (creates reference issue)
const temp = user();
temp.name = 'Kerolos';
user.set(temp);  // Might not trigger reactivity properly

// ✅ Correct: Create new object then set
user.set({ ...user(), name: 'Kerolos' });

// ✅ Or use update() instead (better)
user.update(u => ({ ...u, name: 'Kerolos' }));
```

---

### 2. `.update()` - Transform Current Value

**Purpose**: Modify the signal value based on its current state.

#### Syntax:
```typescript
signal.update((currentValue) => newValue);
```

#### When to Use:
- Need current value to compute new value
- Adding/removing items from arrays
- Incrementing counters
- Filtering operations
- Better performance than `set()`

#### Examples:

```typescript
// ============================================
// Example 1: Counter Increment
// ============================================
const counter = signal<number>(0);

incrementCounter() {
  counter.update(currentValue => currentValue + 1);
}

decrementCounter() {
  counter.update(currentValue => currentValue - 1);
}

// Usage:
incrementCounter();  // counter() = 1
incrementCounter();  // counter() = 2
decrementCounter();  // counter() = 1

// ============================================
// Example 2: Array Operations - Add Item
// ============================================
const items = signal<string[]>(['Apple', 'Banana']);

addItem(newItem: string) {
  items.update(currentItems => [...currentItems, newItem]);
}

// Usage:
addItem('Orange');
console.log(items());  // Output: ['Apple', 'Banana', 'Orange']

// ============================================
// Example 3: Array Operations - Remove Item
// ============================================
removeItem(index: number) {
  items.update(currentItems => 
    currentItems.filter((_, i) => i !== index)
  );
}

// Usage:
removeItem(0);  // Removes 'Apple'
console.log(items());  // Output: ['Banana', 'Orange']

// ============================================
// Example 4: Array Operations - Update Item
// ============================================
interface Product {
  id: number;
  name: string;
  price: number;
}

products = signal<Product[]>([
  { id: 1, name: 'Phone', price: 999 },
  { id: 2, name: 'Laptop', price: 1999 }
]);

updateProductPrice(id: number, newPrice: number) {
  products.update(currentProducts =>
    currentProducts.map(product =>
      product.id === id 
        ? { ...product, price: newPrice }
        : product
    )
  );
}

// Usage:
updateProductPrice(1, 899);
// Result: [{ id: 1, name: 'Phone', price: 899 }, ...]

// ============================================
// Example 5: Array Operations - Map/Transform
// ============================================
changeAllImageUrls() {
  products.update(currentProducts =>
    currentProducts.map(product => ({
      ...product,
      image: 'https://new-image-url.com/image.png'
    }))
  );
}

// ============================================
// Example 6: Object Update
// ============================================
interface UserProfile {
  id: number;
  name: string;
  email: string;
  age: number;
}

user = signal<UserProfile>({
  id: 1,
  name: 'Ahmed',
  email: 'ahmed@example.com',
  age: 25
});

updateUserAge(newAge: number) {
  user.update(currentUser => ({
    ...currentUser,
    age: newAge
  }));
}

// ============================================
// Example 7: Complex Object Update
// ============================================
interface ShoppingCart {
  items: Product[];
  total: number;
  discount: number;
}

cart = signal<ShoppingCart>({
  items: [],
  total: 0,
  discount: 0
});

addToCart(product: Product) {
  cart.update(currentCart => ({
    ...currentCart,
    items: [...currentCart.items, product],
    total: currentCart.total + product.price
  }));
}

// ============================================
// Example 8: Boolean Toggle
// ============================================
isMenuOpen = signal<boolean>(false);

toggleMenu() {
  isMenuOpen.update(current => !current);
}

// ============================================
// Example 9: Conditional Update
// ============================================
userRole = signal<string>('user');

promoteUser() {
  userRole.update(current => 
    current === 'user' ? 'admin' : 'user'
  );
}

// ============================================
// Example 10: Multiple Operations in One Update
// ============================================
updateMultiple() {
  items.update(currentItems => {
    // Can use curly braces for complex logic
    const filtered = currentItems.filter(item => item.length > 0);
    const sorted = filtered.sort();
    const unique = [...new Set(sorted)];
    return unique;
  });
}
```

#### ✅ `.update()` vs `.set()` - When to Use Which:

```typescript
// Scenario 1: Adding item to array
// ❌ With set() - Need to get current value first
const temp = items();
temp.push(newItem);
items.set(temp);

// ✅ With update() - Cleaner syntax
items.update(current => [...current, newItem]);

// Scenario 2: Simple replacement
// ✅ With set() - Simpler
status.set('completed');

// ⚠️ With update() - Unnecessary
status.update(current => 'completed');

// Scenario 3: Dependent on current value
// ❌ With set() - Multiple calls, risk of race conditions
const x = counter();
counter.set(x + 1);

// ✅ With update() - Guaranteed consistent
counter.update(current => current + 1);
```

---

### 3. `.mutate()` - Direct Mutation (Rare)

**Purpose**: Directly mutate the signal's value (not recommended for immutability).

#### Syntax:
```typescript
signal.mutate((value) => {
  // Directly modify value
});
```

#### ⚠️ Warning:
Generally **NOT RECOMMENDED** because it breaks immutability patterns. Only use when necessary for performance with large arrays/objects.

#### Example:
```typescript
const items = signal<Item[]>([
  { id: 1, name: 'Item 1' },
  { id: 2, name: 'Item 2' }
]);

// ❌ Avoid this
items.mutate(array => {
  array[0].name = 'Updated';
});

// ✅ Prefer this
items.update(array =>
  array.map((item, i) =>
    i === 0 ? { ...item, name: 'Updated' } : item
  )
);
```

---

### 4. Signal Getter - Reading Value

**Purpose**: Access the current value of a signal.

#### Syntax:
```typescript
const value = signal();
```

#### Examples:

```typescript
const name = signal<string>('Ahmed');
const age = signal<number>(25);
const products = signal<Product[]>([]);

// Reading values
console.log(name());        // Output: 'Ahmed'
console.log(age());         // Output: 25
console.log(products());    // Output: []

// Using in conditions
if (products().length > 0) {
  console.log('Products available');
}

// Using in loops
products().forEach(product => {
  console.log(product.name);
});

// Using with array methods
const prices = products().map(p => p.price);
const total = products().reduce((sum, p) => sum + p.price, 0);

// Using in calculations
const averageAge = age() + 5;
const greeting = `Hello ${name()}!`;
```

---

## TypeScript Methods with Signals

### Array Methods with Signals

#### 1. `.map()` - Transform Each Element

```typescript
products = signal<Product[]>([
  { id: 1, name: 'Phone', price: 999 },
  { id: 2, name: 'Laptop', price: 1999 }
]);

// ============================================
// Example 1: Extract prices
// ============================================
getPrices() {
  return this.products().map(product => product.price);
  // Returns: [999, 1999]
}

// ============================================
// Example 2: Transform products
// ============================================
formatProductsForDisplay() {
  return this.products().map(product => ({
    ...product,
    formattedPrice: `$${product.price}`
  }));
}

// ============================================
// Example 3: Update all images
// ============================================
updateAllImages() {
  this.products.update(products =>
    products.map(product => ({
      ...product,
      image: 'https://new-image-url.com/image.png'
    }))
  );
}

// ============================================
// Example 4: Apply discount to all
// ============================================
applyDiscount(discount: number) {
  this.products.update(products =>
    products.map(product => ({
      ...product,
      price: product.price * (1 - discount / 100)
    }))
  );
}
```

#### 2. `.filter()` - Select Elements

```typescript
products = signal<Product[]>([
  { id: 1, name: 'Phone', price: 999, stock: 10 },
  { id: 2, name: 'Laptop', price: 1999, stock: 0 },
  { id: 3, name: 'Tablet', price: 599, stock: 5 }
]);

// ============================================
// Example 1: Get products in stock
// ============================================
getInStockProducts() {
  return this.products().filter(product => product.stock > 0);
  // Returns: [Phone, Tablet]
}

// ============================================
// Example 2: Filter by price range
// ============================================
getAffordableProducts(maxPrice: number) {
  return this.products().filter(product => product.price <= maxPrice);
}

// ============================================
// Example 3: Remove item from list
// ============================================
removeProduct(id: number) {
  this.products.update(products =>
    products.filter(product => product.id !== id)
  );
}

// ============================================
// Example 4: Clear completed items
// ============================================
clearCompleted() {
  this.products.update(products =>
    products.filter(product => !product.isCompleted)
  );
}

// ============================================
// Example 5: Search/Filter with condition
// ============================================
searchTerm = signal<string>('');

getSearchResults() {
  const term = this.searchTerm().toLowerCase();
  return this.products().filter(product =>
    product.name.toLowerCase().includes(term)
  );
}
```

#### 3. `.find()` - Get First Match

```typescript
products = signal<Product[]>([
  { id: 1, name: 'Phone', price: 999 },
  { id: 2, name: 'Laptop', price: 1999 },
  { id: 3, name: 'Tablet', price: 599 }
]);

// ============================================
// Example 1: Find by ID
// ============================================
getProductById(id: number) {
  const product = this.products().find(p => p.id === id);
  return product;
  // Returns: { id: 1, name: 'Phone', price: 999 }
}

// ============================================
// Example 2: Find with condition
// ============================================
getMostExpensive() {
  const maxPrice = Math.max(...this.products().map(p => p.price));
  return this.products().find(p => p.price === maxPrice);
}

// ============================================
// Example 3: Find with optional chaining
// ============================================
getProductNameById(id: number) {
  const product = this.products().find(p => p.id === id);
  return product?.name ?? 'Not found';
}

// ============================================
// Example 4: Safe access with find
// ============================================
isProductAvailable(id: number): boolean {
  const product = this.products().find(p => p.id === id);
  return product ? product.stock > 0 : false;
}
```

#### 4. `.reduce()` - Aggregate Values

```typescript
products = signal<Product[]>([
  { id: 1, name: 'Phone', price: 999, quantity: 2 },
  { id: 2, name: 'Laptop', price: 1999, quantity: 1 },
  { id: 3, name: 'Tablet', price: 599, quantity: 3 }
]);

// ============================================
// Example 1: Calculate total price
// ============================================
getTotalPrice() {
  return this.products().reduce((total, product) => {
    return total + (product.price * product.quantity);
  }, 0);
  // Returns: 999*2 + 1999*1 + 599*3 = 5194
}

// ============================================
// Example 2: Count items
// ============================================
getTotalItems() {
  return this.products().reduce((count, product) => {
    return count + product.quantity;
  }, 0);
}

// ============================================
// Example 3: Group by category
// ============================================
groupByCategory() {
  interface ProductsByCategory {
    [category: string]: Product[];
  }
  
  return this.products().reduce((grouped: ProductsByCategory, product) => {
    if (!grouped[product.category]) {
      grouped[product.category] = [];
    }
    grouped[product.category].push(product);
    return grouped;
  }, {});
}

// ============================================
// Example 4: Create summary object
// ============================================
getSummary() {
  return this.products().reduce((summary, product) => ({
    totalPrice: summary.totalPrice + product.price,
    totalItems: summary.totalItems + product.quantity,
    averagePrice: (summary.totalPrice + product.price) / 
                  (summary.totalItems + product.quantity)
  }), { totalPrice: 0, totalItems: 0, averagePrice: 0 });
}
```

#### 5. `.forEach()` - Iterate

```typescript
products = signal<Product[]>([
  { id: 1, name: 'Phone' },
  { id: 2, name: 'Laptop' },
  { id: 3, name: 'Tablet' }
]);

// ============================================
// Example 1: Log all products
// ============================================
logAllProducts() {
  this.products().forEach(product => {
    console.log(product.name);
  });
}

// ============================================
// Example 2: Perform action on each
// ============================================
notifyOutOfStock() {
  this.products().forEach(product => {
    if (product.stock === 0) {
      this.notificationService.notify(`${product.name} is out of stock`);
    }
  });
}

// ============================================
// Example 3: Calculate with side effects
// ============================================
updateInventory() {
  this.products().forEach((product, index) => {
    const previousValue = this.previousInventory()[index];
    if (product.stock < previousValue.stock) {
      this.sendAlert(`${product.name} stock decreased`);
    }
  });
}
```

#### 6. `.some()` & `.every()` - Check Conditions

```typescript
products = signal<Product[]>([
  { id: 1, name: 'Phone', stock: 10 },
  { id: 2, name: 'Laptop', stock: 0 },
  { id: 3, name: 'Tablet', stock: 5 }
]);

// ============================================
// Example 1: Check if any item out of stock
// ============================================
hasOutOfStockItems(): boolean {
  return this.products().some(product => product.stock === 0);
  // Returns: true
}

// ============================================
// Example 2: Check if all items in stock
// ============================================
allInStock(): boolean {
  return this.products().every(product => product.stock > 0);
  // Returns: false
}

// ============================================
// Example 3: Validate before action
// ============================================
canCheckout(): boolean {
  return this.products().every(product => product.stock > 0);
}

// ============================================
// Example 4: Complex condition
// ============================================
hasExpensiveItems(threshold: number): boolean {
  return this.products().some(product => product.price > threshold);
}
```

#### 7. `.sort()` - Order Elements

```typescript
products = signal<Product[]>([
  { id: 3, name: 'Tablet', price: 599 },
  { id: 1, name: 'Phone', price: 999 },
  { id: 2, name: 'Laptop', price: 1999 }
]);

// ============================================
// Example 1: Sort by price ascending
// ============================================
sortByPriceAsc() {
  return this.products().sort((a, b) => a.price - b.price);
  // Returns: [Tablet, Phone, Laptop]
}

// ============================================
// Example 2: Sort by price descending
// ============================================
sortByPriceDesc() {
  return this.products().sort((a, b) => b.price - a.price);
  // Returns: [Laptop, Phone, Tablet]
}

// ============================================
// Example 3: Sort by name
// ============================================
sortByName() {
  return this.products().sort((a, b) =>
    a.name.localeCompare(b.name)
  );
}

// ============================================
// Example 4: Sort and update signal
// ============================================
sortProductsByPrice() {
  this.products.update(products =>
    [...products].sort((a, b) => a.price - b.price)
  );
}
```

#### 8. Spread Operator `[...]` - Copy Arrays

```typescript
// ============================================
// Example 1: Shallow copy
// ============================================
const originalArray = [1, 2, 3];
const copiedArray = [...originalArray];
copiedArray.push(4);
console.log(originalArray);  // [1, 2, 3] - unchanged
console.log(copiedArray);    // [1, 2, 3, 4]

// ============================================
// Example 2: Combine arrays
// ============================================
items = signal<string[]>(['Apple']);
newItems = signal<string[]>(['Banana', 'Orange']);

addNewItems() {
  this.items.update(current => [...current, ...this.newItems()]);
  // Result: ['Apple', 'Banana', 'Orange']
}

// ============================================
// Example 3: Add item at beginning
// ============================================
addAtBeginning(item: string) {
  this.items.update(current => [item, ...current]);
}

// ============================================
// Example 4: Remove duplicate (with Set)
// ============================================
removeDuplicates() {
  this.items.update(current => [...new Set(current)]);
}

// ============================================
// Example 5: Reverse order
// ============================================
reverseItems() {
  this.items.update(current => [...current].reverse());
}
```

### Object Methods with Signals

#### 1. Spread Operator `{...}` - Copy Objects

```typescript
interface User {
  id: number;
  name: string;
  email: string;
}

user = signal<User>({ id: 1, name: 'Ahmed', email: 'ahmed@email.com' });

// ============================================
// Example 1: Basic object copy and update
// ============================================
updateUserEmail(newEmail: string) {
  this.user.update(current => ({
    ...current,
    email: newEmail
  }));
}

// ============================================
// Example 2: Merge objects
// ============================================
mergeUserData(additionalData: Partial<User>) {
  this.user.update(current => ({
    ...current,
    ...additionalData
  }));
}

// ============================================
// Example 3: Nested object update
// ============================================
interface UserProfile {
  id: number;
  name: string;
  address: {
    city: string;
    country: string;
  };
}

profile = signal<UserProfile>({
  id: 1,
  name: 'Ahmed',
  address: { city: 'Cairo', country: 'Egypt' }
});

updateCity(newCity: string) {
  this.profile.update(current => ({
    ...current,
    address: {
      ...current.address,
      city: newCity
    }
  }));
}
```

#### 2. `Object.assign()` - Merge Objects

```typescript
interface Config {
  theme: string;
  language: string;
  fontSize: number;
}

config = signal<Config>({
  theme: 'dark',
  language: 'en',
  fontSize: 14
});

// ============================================
// Example: Update multiple properties
// ============================================
updateConfig(updates: Partial<Config>) {
  this.config.update(current =>
    Object.assign({}, current, updates)
  );
}

// Usage:
updateConfig({ theme: 'light', fontSize: 16 });
```

#### 3. `Object.keys()` & `Object.values()` - Get Object Data

```typescript
settings = signal<Record<string, boolean>>({
  notifications: true,
  darkMode: false,
  autoSave: true
});

// ============================================
// Example 1: Get all keys
// ============================================
getSettingNames() {
  return Object.keys(this.settings());
  // Returns: ['notifications', 'darkMode', 'autoSave']
}

// ============================================
// Example 2: Get all values
// ============================================
areAllEnabled(): boolean {
  return Object.values(this.settings()).every(v => v === true);
}

// ============================================
// Example 3: Filter settings
// ============================================
getEnabledSettings() {
  return Object.entries(this.settings())
    .filter(([_, value]) => value === true)
    .map(([key, _]) => key);
}
```

### String Methods with Signals

```typescript
searchTerm = signal<string>('');
username = signal<string>('Ahmed');

// ============================================
// Example 1: Convert to lowercase
// ============================================
normalizeSearch() {
  return this.searchTerm().toLowerCase();
}

// ============================================
// Example 2: Trim whitespace
// ============================================
getCleanSearchTerm() {
  return this.searchTerm().trim();
}

// ============================================
// Example 3: Check if contains text
// ============================================
isSearchActive(): boolean {
  return this.searchTerm().length > 0;
}

// ============================================
// Example 4: Split and process
// ============================================
getSearchTags() {
  return this.searchTerm()
    .split(',')
    .map(tag => tag.trim())
    .filter(tag => tag.length > 0);
}

// ============================================
// Example 5: Replace in string
// ============================================
formatUsername() {
  return this.username()
    .replace('Ahmed', 'Mr. Ahmed')
    .toUpperCase();
}
```

---

## Practical Examples

### Complete Shopping Cart Example

```typescript
import { Component, signal, computed } from '@angular/core';

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

@Component({
  selector: 'app-shopping-cart',
  template: `
    <div>
      <h2>Shopping Cart</h2>
      
      <!-- Display items -->
      <div *ngFor="let item of cartItems()">
        <p>{{ item.name }} - ${{ item.price }} x {{ item.quantity }}</p>
        <button (click)="removeItem(item.id)">Remove</button>
        <button (click)="increaseQuantity(item.id)">+</button>
        <button (click)="decreaseQuantity(item.id)">-</button>
      </div>
      
      <!-- Summary -->
      <h3>Total: ${{ totalPrice() }}</h3>
      <p>Items: {{ totalItems() }}</p>
      <p>Tax: ${{ tax() }}</p>
      <p>Final Total: ${{ finalTotal() }}</p>
    </div>
  `
})
export class ShoppingCartComponent {
  // Signals
  cartItems = signal<CartItem[]>([
    { id: 1, name: 'Phone', price: 999, quantity: 1 },
    { id: 2, name: 'Laptop', price: 1999, quantity: 1 }
  ]);
  
  taxRate = signal<number>(0.1);
  
  // Computed values (derived from signals)
  totalPrice = computed(() =>
    this.cartItems().reduce((sum, item) =>
      sum + (item.price * item.quantity), 0
    )
  );
  
  totalItems = computed(() =>
    this.cartItems().reduce((count, item) =>
      count + item.quantity, 0
    )
  );
  
  tax = computed(() =>
    this.totalPrice() * this.taxRate()
  );
  
  finalTotal = computed(() =>
    this.totalPrice() + this.tax()
  );
  
  // Methods
  removeItem(id: number) {
    this.cartItems.update(items =>
      items.filter(item => item.id !== id)
    );
  }
  
  increaseQuantity(id: number) {
    this.cartItems.update(items =>
      items.map(item =>
        item.id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  }
  
  decreaseQuantity(id: number) {
    this.cartItems.update(items =>
      items.map(item =>
        item.id === id && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
    );
  }
  
  clearCart() {
    this.cartItems.set([]);
  }
}
```

### Todo List Example

```typescript
interface Todo {
  id: number;
  title: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
}

export class TodoComponent {
  todos = signal<Todo[]>([]);
  searchTerm = signal<string>('');
  filterPriority = signal<'all' | 'low' | 'medium' | 'high'>('all');
  
  // Computed: Filter todos
  filteredTodos = computed(() => {
    const search = this.searchTerm().toLowerCase();
    const priority = this.filterPriority();
    
    return this.todos().filter(todo => {
      const matchesSearch = todo.title.toLowerCase().includes(search);
      const matchesPriority = priority === 'all' || todo.priority === priority;
      return matchesSearch && matchesPriority;
    });
  });
  
  // Computed: Statistics
  stats = computed(() => ({
    total: this.todos().length,
    completed: this.todos().filter(t => t.completed).length,
    pending: this.todos().filter(t => !t.completed).length
  }));
  
  // Add todo
  addTodo(title: string, priority: Todo['priority']) {
    this.todos.update(todos => [...todos, {
      id: Date.now(),
      title,
      completed: false,
      priority
    }]);
  }
  
  // Toggle completion
  toggleTodo(id: number) {
    this.todos.update(todos =>
      todos.map(todo =>
        todo.id === id
          ? { ...todo, completed: !todo.completed }
          : todo
      )
    );
  }
  
  // Delete todo
  deleteTodo(id: number) {
    this.todos.update(todos =>
      todos.filter(todo => todo.id !== id)
    );
  }
  
  // Clear completed
  clearCompleted() {
    this.todos.update(todos =>
      todos.filter(todo => !todo.completed)
    );
  }
}
```

---

## Best Practices

### 1. ✅ Use Signals for State Management

```typescript
// ✅ Good
export class Component {
  count = signal<number>(0);
  items = signal<Item[]>([]);
  isLoading = signal<boolean>(false);
}

// ❌ Avoid
export class Component {
  count = 0;  // Plain variable
  items: Item[] = [];  // Plain array
  isLoading = false;  // Plain boolean
}
```

### 2. ✅ Use Immutable Updates

```typescript
// ✅ Good - immutable
products.update(items =>
  items.map(item =>
    item.id === id ? { ...item, price: newPrice } : item
  )
);

// ❌ Avoid - mutating directly
products.mutate(items => {
  const item = items.find(i => i.id === id);
  if (item) item.price = newPrice;
});
```

### 3. ✅ Use `computed()` for Derived State

```typescript
// ✅ Good - computed signals
totalPrice = computed(() =>
  this.items().reduce((sum, item) => sum + item.price, 0)
);

// ❌ Avoid - separate signals that need manual sync
totalPrice = signal(0);
// Then manually update whenever items changes
```

### 4. ✅ Keep Signals at Component Level

```typescript
// ✅ Good
export class ParentComponent {
  items = signal<Item[]>([]);
  
  onItemAdded(item: Item) {
    this.items.update(items => [...items, item]);
  }
}

// ❌ Avoid - signals in services
@Injectable()
export class ItemService {
  items = signal<Item[]>([]);  // Not ideal for shared state
}
```

### 5. ✅ Use Readonly for Read-Only Signals

```typescript
// In service
private _items = signal<Item[]>([]);
public readonly items = this._items.asReadonly();

public addItem(item: Item) {
  this._items.update(items => [...items, item]);
}
```

### 6. ✅ Type Your Signals Properly

```typescript
// ✅ Good - explicit types
items = signal<Item[]>([]);
count = signal<number>(0);
status = signal<'idle' | 'loading' | 'done'>('idle');

// ⚠️ Avoid - implicit types
items = signal([]);  // Type is never[]
```

### 7. ✅ Use Effect for Side Effects

```typescript
import { effect } from '@angular/core';

export class Component {
  count = signal(0);
  
  constructor() {
    effect(() => {
      console.log('Count changed to:', this.count());
      // Save to localStorage
      localStorage.setItem('count', this.count().toString());
    });
  }
}
```

---

## Common Mistakes

### ❌ Mistake 1: Forgetting to Call Signal as Function

```typescript
// ❌ Wrong
const name = signal('Ahmed');
console.log(name);  // Logs the signal function, not the value

// ✅ Correct
console.log(name());  // Logs 'Ahmed'
```

### ❌ Mistake 2: Mutating Array/Object Without Update

```typescript
// ❌ Wrong - won't trigger reactivity
const items = signal(['apple']);
const arr = items();
arr.push('banana');
items.set(arr);  // Same reference, might not trigger

// ✅ Correct - create new reference
items.update(arr => [...arr, 'banana']);
```

### ❌ Mistake 3: Forgetting Parentheses in Templates

```html
<!-- ❌ Wrong -->
<p>{{ count }}</p>

<!-- ✅ Correct (Angular 16+) -->
<p>{{ count() }}</p>

<!-- ✅ Also works (newer Angular versions handle it) -->
<p>{{ count }}</p>
```

### ❌ Mistake 4: Unnecessary Nested Signals

```typescript
// ❌ Wrong - nested signals are complicated
data = signal({
  items: signal<Item[]>([])
});

// ✅ Correct - use computed for derived data
items = signal<Item[]>([]);
summary = computed(() => ({
  count: this.items().length,
  total: this.items().reduce((s, i) => s + i.price, 0)
}));
```

### ❌ Mistake 5: Not Using Immutability in Arrays

```typescript
// ❌ Wrong - returns same array reference
updateItems() {
  const arr = this.items();
  arr[0].name = 'Updated';
  this.items.set(arr);  // Same reference!
}

// ✅ Correct - create new array
updateItems() {
  this.items.update(items =>
    items.map((item, i) =>
      i === 0 ? { ...item, name: 'Updated' } : item
    )
  );
}
```

---

## Performance Tips

### 1. Use `computed()` Instead of Manual Calculations

```typescript
// ❌ Bad - recalculates on every component check
getTotal() {
  return this.items().reduce((sum, item) => sum + item.price, 0);
}

// ✅ Good - caches result, recalculates only if dependencies change
total = computed(() =>
  this.items().reduce((sum, item) => sum + item.price, 0)
);
```

### 2. Avoid Creating New Objects in Templates

```html
<!-- ❌ Bad - creates new object on every change detection -->
{{ { name: item.name, price: item.price } | json }}

<!-- ✅ Good - signal computed once -->
<p>{{ itemDisplay() }}</p>
```

```typescript
itemDisplay = computed(() => ({
  name: this.item().name,
  price: this.item().price
}));
```

### 3. Use OnPush Change Detection with Signals

```typescript
import { ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-component',
  template: `...`,
  changeDetection: ChangeDetectionStrategy.OnPush  // ✅ Optimal with signals
})
export class Component {
  items = signal<Item[]>([]);
}
```

### 4. Minimize Signal Updates

```typescript
// ❌ Bad - multiple updates
addItems(newItems: Item[]) {
  newItems.forEach(item => {
    this.items.update(items => [...items, item]);
  });
}

// ✅ Good - single update
addItems(newItems: Item[]) {
  this.items.update(items => [...items, ...newItems]);
}
```

### 5. Use Untracked for Expensive Operations

```typescript
import { untracked } from '@angular/core';

constructor() {
  effect(() => {
    console.log(this.selectedId());
    
    // Don't re-run if itemsCount changes
    const count = untracked(() => this.items().length);
    console.log(`Total items: ${count}`);
  });
}
```

---

## Summary Table

| Concept | Method | Use Case | Example |
|---------|--------|----------|---------|
| **Read Signal** | `signal()` | Get current value | `console.log(count())` |
| **Set Value** | `.set(value)` | Replace entire value | `count.set(5)` |
| **Update Value** | `.update(fn)` | Transform based on current | `count.update(c => c + 1)` |
| **Transform Array** | `.map()` | Change each element | `items().map(i => ({...i}))` |
| **Filter Array** | `.filter()` | Select matching elements | `items().filter(i => i.price > 100)` |
| **Find Element** | `.find()` | Get first match | `items().find(i => i.id === 5)` |
| **Aggregate** | `.reduce()` | Combine to single value | `items().reduce((sum, i) => sum + i.price, 0)` |
| **Derived State** | `computed()` | Auto-calculated value | `computed(() => items().length)` |
| **Side Effects** | `effect()` | React to changes | `effect(() => console.log(count()))` |

---

## Additional Resources

- [Angular Signals Documentation](https://angular.io/guide/signals)
- [TypeScript Array Methods](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [RxJS vs Signals Comparison](https://angular.io/guide/signals-comparison)

---

**Created By:** Claude  
**Last Updated:** April 2026  
**Version:** 1.0

---

## Quick Reference Cheat Sheet

```typescript
// Creating Signals
const count = signal(0);
const items = signal<Item[]>([]);
const status = signal<'idle' | 'loading'>('idle');

// Reading Values
count();
items().length;
status() === 'idle';

// Updating Signals
count.set(5);
items.update(arr => [...arr, newItem]);

// Array Methods
items().map(i => i.name);
items().filter(i => i.active);
items().find(i => i.id === 1);
items().reduce((sum, i) => sum + i.price, 0);

// Object Methods
{ ...item, name: 'New' };
Object.assign({}, item, { name: 'New' });

// Computed & Effects
const total = computed(() => items().reduce(...));
effect(() => console.log(count()));
```

---

🎉 **You're now a Signals Expert!** 🎉
