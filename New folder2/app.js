// Main Application Class
class OrderManagementApp {
    constructor() {
        this.currentTab = 'orders';
        this.modal = null;
        this.init();
    }

    // Apply preview grid columns based on selector
    applyPreviewGridColumns() {
        const previewGrid = document.getElementById('file-preview-grid');
        const colSelect = document.getElementById('grid-columns-select');
        if (!previewGrid || !colSelect) return;
        previewGrid.classList.remove('cols-2', 'cols-3', 'cols-4');
        const value = parseInt(colSelect.value, 10);
        if ([2, 3, 4].includes(value)) {
            previewGrid.classList.add(`cols-${value}`);
        }
    }

    async init() {
        try {
            // Initialize database
            await dbManager.init();
            console.log('پایگاه داده آماده است');

            // Initialize Day.js with Jalaliday
            this.initializeDateLibrary();
            
            // Initialize catalog
            this.initCatalog();
            
            // Setup event listeners
            this.setupEventListeners();
            
            // Setup offline detection
            this.setupOfflineDetection();
            
            // Load initial data
            await this.loadInitialData();
            
            // Initialize accordion
            this.initAccordion();
            
            // Set current date as default
            this.setDefaultDates();
            
            // Test database connection by loading customers
            try {
                const testCustomers = await dbManager.getAllCustomers();
                console.log('Database test - customers loaded:', testCustomers);
            } catch (error) {
                console.error('Database test failed:', error);
            }
            
        } catch (error) {
            console.error('خطا در راه‌اندازی برنامه:', error);
            this.showNotification('خطا در راه‌اندازی برنامه', 'error');
        }
    }

    initializeDateLibrary() {
        // Initialize Day.js with plugins
        if (typeof dayjs !== 'undefined') {
            dayjs.extend(window.jalaliday);
            dayjs.calendar('jalali');
            dayjs.locale('fa');
            console.log('Day.js with Jalaliday initialized');
        }
    }

    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-button').forEach(button => {
            button.addEventListener('click', (e) => {
                const tabName = e.currentTarget.dataset.tab;
                this.switchTab(tabName);
            });
        });

        // Order form submission
        const orderForm = document.getElementById('order-form');
        if (orderForm) {
            orderForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleOrderSubmit();
            });
        }

        // Modal close
        const closeModalBtn = document.getElementById('close-modal');
        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', () => {
                this.closeModal();
            });
        }

        // Close modal when clicking on overlay
        const customerModal = document.getElementById('customer-modal');
        if (customerModal) {
            customerModal.addEventListener('click', (e) => {
                if (e.target === e.currentTarget) {
                    this.closeModal();
                }
            });
        }

        // Close modal with ESC key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const modal = document.getElementById('customer-modal');
                if (modal && modal.classList.contains('active')) {
                    this.closeModal();
                }
            }
        });

        // Dimensions modal close on background click
        const dimensionsModal = document.getElementById('dimensions-modal');
        if (dimensionsModal) {
            dimensionsModal.addEventListener('click', (e) => {
                if (e.target.id === 'dimensions-modal') {
                    this.closeDimensionsModal();
                }
            });
        }

        // Sizes form submission
        const sizesForm = document.getElementById('sizes-form');
        if (sizesForm) {
            sizesForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleSizeSubmit();
            });
        }

        // Clear sizes button
        const clearSizesBtn = document.getElementById('clear-sizes-btn');
        if (clearSizesBtn) {
            clearSizesBtn.addEventListener('click', () => {
                this.clearSizesForm();
                this.showNotification('فرم پاک شد', 'info');
            });
        }

        // Event delegation for size card buttons
        document.addEventListener('click', (e) => {
            const editBtn = e.target.closest('.edit-size-btn');
            const deleteBtn = e.target.closest('.delete-size-btn');
            
            if (editBtn) {
                const sizeId = editBtn.dataset.sizeId;
                this.editSize(sizeId);
            } else if (deleteBtn) {
                const sizeId = deleteBtn.dataset.sizeId;
                console.log('Deleting size:', sizeId);
                this.deleteSize(sizeId);
            }
        });

        // Modal overlay click handler (if modal-overlay exists)
        const modalOverlay = document.getElementById('modal-overlay');
        if (modalOverlay) {
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === e.currentTarget) {
                    this.closeModal();
                }
            });
        }

        // Add buttons
        const addSizeBtn = document.getElementById('add-size-btn');
        if (addSizeBtn) {
            addSizeBtn.addEventListener('click', () => {
                this.showAddSizeModal();
            });
        }

        const addSetBtn = document.getElementById('add-set-btn');
        if (addSetBtn) {
            addSetBtn.addEventListener('click', () => {
                this.showAddSetModal();
            });
        }

        const addCatalogBtn = document.getElementById('add-catalog-btn');
        if (addCatalogBtn) {
            addCatalogBtn.addEventListener('click', () => {
                this.showAddCatalogModal();
            });
        }

        const addCustomerBtn = document.getElementById('add-customer-btn');
        if (addCustomerBtn) {
            addCustomerBtn.addEventListener('click', () => {
                this.showAddCustomerModal();
            });
        }


        // Customer search
        const searchCustomers = document.getElementById('search-customers');
        if (searchCustomers) {
            searchCustomers.addEventListener('input', (e) => {
                this.searchCustomersInTab(e.target.value);
            });
        }

        // Customer view toggle
        const gridViewCustomers = document.getElementById('grid-view-customers');
        const tableViewCustomers = document.getElementById('table-view-customers');
        
        if (gridViewCustomers) {
            gridViewCustomers.addEventListener('click', () => {
                this.switchCustomerView('grid');
            });
        }
        
        if (tableViewCustomers) {
            tableViewCustomers.addEventListener('click', () => {
                this.switchCustomerView('table');
            });
        }

        // ===== CATALOG EVENT LISTENERS =====

        // Upload designs button
        const uploadDesignsBtn = document.getElementById('upload-designs-btn');
        if (uploadDesignsBtn) {
            uploadDesignsBtn.addEventListener('click', () => {
                this.showUploadModal();
            });
        }

        // Edit designs button
        const editDesignsBtn = document.getElementById('edit-designs-btn');
        if (editDesignsBtn) {
            editDesignsBtn.addEventListener('click', () => {
                this.showEditModal();
            });
        }

        // Catalog search and filters
        const catalogSearch = document.getElementById('catalog-search');
        if (catalogSearch) {
            catalogSearch.addEventListener('input', () => {
                this.filterDesigns();
            });
        }

        const filterType = document.getElementById('filter-type');
        if (filterType) {
            filterType.addEventListener('change', () => {
                this.filterDesigns();
            });
        }

        const filterStatus = document.getElementById('filter-status');
        if (filterStatus) {
            filterStatus.addEventListener('change', () => {
                this.filterDesigns();
            });
        }

        const filterFamily = document.getElementById('filter-family');
        if (filterFamily) {
            filterFamily.addEventListener('change', () => {
                this.filterDesigns();
            });
        }

        const sortOptions = document.getElementById('sort-options');
        if (sortOptions) {
            sortOptions.addEventListener('change', () => {
                this.filterDesigns();
            });
        }

        // Tag selection for upload modal
        const tagItems = document.querySelectorAll('#tag-selector .tag-item');
        tagItems.forEach(tagItem => {
            tagItem.addEventListener('click', () => {
                tagItem.classList.toggle('selected');
            });
        });

        // Add new tag functionality
        const addTagBtn = document.getElementById('add-tag-btn');
        const newTagInput = document.getElementById('new-tag-input');
        if (addTagBtn && newTagInput) {
            addTagBtn.addEventListener('click', () => {
                const newTag = newTagInput.value.trim();
                if (newTag) {
                    this.addNewTag(newTag);
                    newTagInput.value = '';
                }
            });
            
            newTagInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    const newTag = newTagInput.value.trim();
                    if (newTag) {
                        this.addNewTag(newTag);
                        newTagInput.value = '';
                    }
                }
            });
        }

        // View mode toggle - Grid columns
        const grid2Btn = document.getElementById('grid-2-btn');
        if (grid2Btn) {
            grid2Btn.addEventListener('click', () => {
                this.switchViewMode('grid-2');
            });
        }

        const grid3Btn = document.getElementById('grid-3-btn');
        if (grid3Btn) {
            grid3Btn.addEventListener('click', () => {
                this.switchViewMode('grid-3');
            });
        }

        const grid4Btn = document.getElementById('grid-4-btn');
        if (grid4Btn) {
            grid4Btn.addEventListener('click', () => {
                this.switchViewMode('grid-4');
            });
        }

        const familyViewBtn = document.getElementById('family-view-btn');
        if (familyViewBtn) {
            familyViewBtn.addEventListener('click', () => {
                this.switchViewMode('family');
            });
        }

        // File input
        const fileInput = document.getElementById('file-input');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                this.handleFileSelection(e.target.files);
            });
        }



        // Batch labeling
        const applyLabelsBtn = document.getElementById('apply-labels-btn');
        if (applyLabelsBtn) {
            applyLabelsBtn.addEventListener('click', () => {
                this.processSelectedFiles();
            });
        }

        const finishUploadBtn = document.getElementById('finish-upload-btn');
        if (finishUploadBtn) {
            finishUploadBtn.addEventListener('click', () => {
                this.finishUploadProcess();
            });
        }

        const applyEditBtn = document.getElementById('apply-edit-btn');
        if (applyEditBtn) {
            applyEditBtn.addEventListener('click', () => {
                this.applyEditChanges();
            });
        }

        const editSelectAllBtn = document.getElementById('edit-select-all-btn');
        if (editSelectAllBtn) {
            editSelectAllBtn.addEventListener('click', () => {
                this.selectAllDesigns();
            });
        }

        const editDeselectAllBtn = document.getElementById('edit-deselect-all-btn');
        if (editDeselectAllBtn) {
            editDeselectAllBtn.addEventListener('click', () => {
                this.deselectAllDesigns();
            });
        }

        const cancelLabelingBtn = document.getElementById('cancel-labeling-btn');
        if (cancelLabelingBtn) {
            cancelLabelingBtn.addEventListener('click', () => {
                this.cancelBatchLabeling();
            });
        }

        const selectAllBtn = document.getElementById('select-all-btn');
        if (selectAllBtn) {
            selectAllBtn.addEventListener('click', () => {
                this.selectAllDesigns();
            });
        }

        const deselectAllBtn = document.getElementById('deselect-all-btn');
        if (deselectAllBtn) {
            deselectAllBtn.addEventListener('click', () => {
                this.deselectAllDesigns();
            });
        }

        // Design type change handler
        const designTypeSelect = document.getElementById('design-type');
        if (designTypeSelect) {
            designTypeSelect.addEventListener('change', (e) => {
                this.handleDesignTypeChange(e.target.value);
            });
        }

        // Family action change handler
        const familyActionRadios = document.querySelectorAll('input[name="family-action"]');
        familyActionRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.handleFamilyActionChange(e.target.value);
            });
        });

        // Family selection modal select button
        const selectFamilyBtn = document.getElementById('select-family-btn');
        if (selectFamilyBtn) {
            selectFamilyBtn.addEventListener('click', () => {
                this.confirmFamilySelection();
            });
        }


        // Family view
        const backToCatalogBtn = document.getElementById('back-to-catalog-btn');
        if (backToCatalogBtn) {
            backToCatalogBtn.addEventListener('click', () => {
                this.showCatalogView();
            });
        }

        const addFamilyMemberBtn = document.getElementById('add-family-member-btn');
        if (addFamilyMemberBtn) {
            addFamilyMemberBtn.addEventListener('click', () => {
                this.showAddFamilyMemberModal();
            });
        }

        // Load sample data button
        const loadSampleBtn = document.getElementById('load-sample-btn');
        if (loadSampleBtn) {
            loadSampleBtn.addEventListener('click', () => {
                this.loadSampleData();
            });
        }

        // Reset database button
        const resetDbBtn = document.getElementById('reset-db-btn');
        if (resetDbBtn) {
            resetDbBtn.addEventListener('click', () => {
                this.resetDatabase();
            });
        }


        // Add order item button - now handled inline in HTML

        // Customer search and management buttons - now handled inline in HTML

        // City filter for customers tab
        document.getElementById('filter-customers-city').addEventListener('change', (e) => {
            this.filterCustomersByCity(e.target.value);
        });

        // Search and filter controls
        document.getElementById('search-orders').addEventListener('input', (e) => {
            this.searchOrders(e.target.value);
        });

        document.getElementById('filter-status').addEventListener('change', (e) => {
            this.filterOrders();
        });

        document.getElementById('filter-date-from').addEventListener('change', (e) => {
            this.filterOrders();
        });

        document.getElementById('filter-date-to').addEventListener('change', (e) => {
            this.filterOrders();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });

        // Preset size selection change
        document.addEventListener('change', (e) => {
            if (e.target.id === 'preset-size') {
                this.loadPresetSize(e.target.value);
            }
        });
    }

    setupOfflineDetection() {
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupOfflineDetection();
            });
            return;
        }

        const connectionIcon = document.getElementById('connection-icon');
        const connectionStatus = document.getElementById('connection-status');

        // Check if elements exist
        if (!connectionIcon || !connectionStatus) {
            console.warn('Connection status elements not found, retrying...');
            setTimeout(() => this.setupOfflineDetection(), 100);
            return;
        }

        const updateConnectionStatus = () => {
            // Find the badge container that holds the connection indicator
            const badgeElement = document.querySelector('.badge');

            if (navigator.onLine) {
                connectionIcon.className = 'fas fa-wifi me-1';
                connectionStatus.textContent = 'آنلاین';
                if (badgeElement) {
                    badgeElement.className = 'badge bg-success fs-6 px-3 py-2';
                }
            } else {
                connectionIcon.className = 'fas fa-wifi-slash me-1';
                connectionStatus.textContent = 'آفلاین';
                if (badgeElement) {
                    badgeElement.className = 'badge bg-danger fs-6 px-3 py-2';
                }
            }
        };

        window.addEventListener('online', updateConnectionStatus);
        window.addEventListener('offline', updateConnectionStatus);
        updateConnectionStatus();

        console.log('Offline detection setup completed');
    }

    async loadInitialData() {
        try {
            await this.loadOrders();
            await this.loadSets();
            await this.loadCatalog();
            await this.loadSavedSizes(); // Load sizes for dimensions modal
        } catch (error) {
            console.error('خطا در بارگذاری داده‌ها:', error);
        }
    }

    setDefaultDates() {
        const orderDateInput = document.getElementById('order-date');
        const deliveryDateInput = document.getElementById('delivery-date');
        
        if (orderDateInput && deliveryDateInput) {
            if (typeof dayjs !== 'undefined') {
                // Use Day.js with Jalaliday for Persian dates
                const today = dayjs().format('YYYY-MM-DD');
                const deliveryDate = dayjs().add(7, 'day').format('YYYY-MM-DD');
                
                orderDateInput.value = today;
                deliveryDateInput.value = deliveryDate;
            } else {
                // Fallback to regular JavaScript dates
                const today = new Date().toISOString().split('T')[0];
                const deliveryDate = new Date();
                deliveryDate.setDate(deliveryDate.getDate() + 7);
                
                orderDateInput.value = today;
                deliveryDateInput.value = deliveryDate.toISOString().split('T')[0];
            }
        }
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-button').forEach(btn => {
            btn.classList.remove('active');
            btn.setAttribute('aria-selected', 'false');
        });
        const activeButton = document.querySelector(`[data-tab="${tabName}"]`);
        if (activeButton) {
            activeButton.classList.add('active');
            activeButton.setAttribute('aria-selected', 'true');
        }

        // Update tab panels
        document.querySelectorAll('.tab-panel').forEach(panel => {
            panel.classList.remove('active');
            panel.setAttribute('aria-hidden', 'true');
        });
        const activePanel = document.getElementById(tabName);
        if (activePanel) {
            activePanel.classList.add('active');
            activePanel.setAttribute('aria-hidden', 'false');
        }

        this.currentTab = tabName;
        
        // Load data for specific tabs
        if (tabName === 'sizes') {
            this.loadSavedSizes();
        } else if (tabName === 'customers') {
            this.loadCustomers();
        } else if (tabName === 'catalog') {
            this.loadCatalog();
            // Set default view mode when switching to catalog tab
            this.switchViewMode(this.currentViewMode);
        }
    }

    async handleOrderSubmit() {
        try {
            // Validate required fields
            const customerName = document.getElementById('customer-name').value.trim();
            const customerPhone = document.getElementById('customer-phone').value.trim();
            
            if (!customerName || !customerPhone) {
                this.showNotification('لطفاً نام و شماره تلفن مشتری را وارد کنید', 'error');
                return;
            }

            // Get customer data
            const customerData = {
                name: customerName,
                phone: customerPhone,
                city: document.getElementById('customer-city').value.trim(),
                address: document.getElementById('customer-address').value.trim()
            };

            // Check if customer exists by phone
            let customer = await dbManager.getCustomerByPhone(customerData.phone);
            let customerId = null;

            if (customer) {
                // Update existing customer if data has changed
                const hasChanges = customer.name !== customerData.name ||
                                 customer.city !== customerData.city ||
                                 customer.address !== customerData.address;
                
                if (hasChanges) {
                    customer.name = customerData.name;
                    customer.city = customerData.city;
                    customer.address = customerData.address;
                    await dbManager.updateCustomer(customer);
                }
                customerId = customer.id;
            } else {
                // Create new customer
                try {
                    customerId = await dbManager.addCustomer(customerData);
                } catch (error) {
                    if (error.message.includes('مشتری با این شماره تلفن قبلاً ثبت شده است')) {
                        // Customer was created by another process, try to get it again
                        customer = await dbManager.getCustomerByPhone(customerData.phone);
                        if (customer) {
                            customerId = customer.id;
                        } else {
                            throw new Error('خطا در ایجاد یا یافتن مشتری');
                        }
                    } else {
                        throw error;
                    }
                }
            }

            // Get order basic data
            const orderData = {
                customerId: customerId,
                customerName: customerData.name,
                customerPhone: customerData.phone,
                customerCity: customerData.city,
                customerAddress: customerData.address,
                orderDate: document.getElementById('order-date').value,
                deliveryDate: document.getElementById('delivery-date').value,
                notes: document.getElementById('order-notes').value
            };

            // Add order to database
            const orderId = await dbManager.addOrder(orderData);

            // Get order items
            const orderItems = this.getOrderItemsData();
            
            // Add each order item
            for (const itemData of orderItems) {
                await dbManager.addOrderItem({
                    ...itemData,
                    orderId: orderId
                });
            }

            this.showNotification('سفارش با موفقیت ثبت شد', 'success');
            document.getElementById('order-form').reset();
            this.resetOrderItems();
            this.setDefaultDates();
            
            // Hide customer history button
            document.getElementById('view-customer-history-btn').style.display = 'none';
            delete document.getElementById('view-customer-history-btn').dataset.customerId;
            
            await this.loadOrders();
        } catch (error) {
            console.error('خطا در ثبت سفارش:', error);
            this.showNotification('خطا در ثبت سفارش', 'error');
        }
    }

    getOrderItemsData() {
        const items = [];
        const itemElements = document.querySelectorAll('.order-item');
        
        itemElements.forEach((element, index) => {
            const sizeInput = element.querySelector('[name="size"]');
            const itemData = {
                itemType: element.querySelector('[name="itemType"]').value,
                size: sizeInput.value,
                fabricType: element.querySelector('[name="fabricType"]').value,
                fabricColor: element.querySelector('[name="fabricColor"]').value,
                itemNotes: element.querySelector('[name="itemNotes"]').value
            };
            
            // Include dimensions data if available
            if (sizeInput && sizeInput.dataset.dimensions) {
                try {
                    itemData.dimensions = JSON.parse(sizeInput.dataset.dimensions);
                } catch (error) {
                    console.warn('Error parsing dimensions data:', error);
                }
            }
            
            // Include preset size reference if available
            if (sizeInput && sizeInput.dataset.presetSizeId) {
                itemData.presetSizeId = sizeInput.dataset.presetSizeId;
            }
            
            if (itemData.itemType) {
                items.push(itemData);
            }
        });
        
        return items;
    }

    resetOrderItems() {
        const container = document.getElementById('order-items-container');
        container.innerHTML = `
            <div class="order-item" data-item-index="0">
                <div class="item-header">
                    <h4>آیتم 1</h4>
                    <button type="button" class="btn btn-danger btn-sm remove-item" onclick="app.removeOrderItem(0)">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>نوع آیتم:</label>
                        <select name="itemType" required>
                            <option value="">انتخاب کنید</option>
                            <option value="set">ست</option>
                            <option value="dress">لباس</option>
                            <option value="suit">کت و شلوار</option>
                            <option value="shirt">پیراهن</option>
                            <option value="pants">شلوار</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>اندازه:</label>
                        <input type="text" name="size" placeholder="مثال: M, 48, 52">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>نوع پارچه:</label>
                        <input type="text" name="fabricType" placeholder="مثال: کتان، پلی‌استر">
                    </div>
                    <div class="form-group">
                        <label>رنگ پارچه:</label>
                        <input type="text" name="fabricColor" placeholder="مثال: مشکی، آبی">
                    </div>
                </div>
                <div class="form-group">
                    <label>توضیحات آیتم:</label>
                    <textarea name="itemNotes" rows="2" placeholder="توضیحات خاص این آیتم"></textarea>
                </div>
            </div>
        `;
    }

    async loadOrders() {
        try {
            const orders = await dbManager.getAllOrders();
            this.allOrders = orders; // Store for filtering
            this.renderOrders(orders);
        } catch (error) {
            console.error('خطا در بارگذاری سفارشات:', error);
        }
    }

    // Order items management
    addOrderItem() {
        const container = document.getElementById('order-items-container');
        const itemCount = container.children.length;
        const newItemIndex = itemCount;
        
        const newItem = document.createElement('div');
        newItem.className = 'order-item';
        newItem.setAttribute('data-item-index', newItemIndex);
        newItem.innerHTML = `
            <div class="item-header">
                <h4>آیتم ${itemCount + 1}</h4>
                <button type="button" class="btn btn-danger btn-sm remove-item" onclick="app.removeOrderItem(${newItemIndex})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>نوع آیتم:</label>
                    <select name="itemType" required>
                        <option value="">انتخاب کنید</option>
                        <option value="set">ست</option>
                        <option value="dress">لباس</option>
                        <option value="suit">کت و شلوار</option>
                        <option value="shirt">پیراهن</option>
                        <option value="pants">شلوار</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>اندازه:</label>
                    <input type="text" name="size" placeholder="مثال: M, 48, 52">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>نوع پارچه:</label>
                    <input type="text" name="fabricType" placeholder="مثال: کتان، پلی‌استر">
                </div>
                <div class="form-group">
                    <label>رنگ پارچه:</label>
                    <input type="text" name="fabricColor" placeholder="مثال: مشکی، آبی">
                </div>
            </div>
            <div class="form-group">
                <label>توضیحات آیتم:</label>
                <textarea name="itemNotes" rows="2" placeholder="توضیحات خاص این آیتم"></textarea>
            </div>
        `;
        
        container.appendChild(newItem);
    }

    removeOrderItem(index) {
        const container = document.getElementById('order-items-container');
        const items = container.querySelectorAll('.order-item');
        
        if (items.length > 1) {
            items[index].remove();
            // Renumber remaining items
            this.renumberOrderItems();
        } else {
            this.showNotification('حداقل یک آیتم باید وجود داشته باشد', 'error');
        }
    }

    renumberOrderItems() {
        const container = document.getElementById('order-items-container');
        const items = container.querySelectorAll('.order-item');
        
        items.forEach((item, index) => {
            item.setAttribute('data-item-index', index);
            item.querySelector('h4').textContent = `آیتم ${index + 1}`;
            const removeBtn = item.querySelector('.remove-item');
            removeBtn.setAttribute('onclick', `app.removeOrderItem(${index})`);
        });
    }

    // Search and filter methods
    async searchOrders(query) {
        if (!query.trim()) {
            this.renderOrders(this.allOrders || []);
            return;
        }

        try {
            const results = await dbManager.searchOrders(query);
            this.renderOrders(results);
        } catch (error) {
            console.error('خطا در جستجو:', error);
        }
    }

    async filterOrders() {
        try {
            let filteredOrders = this.allOrders || [];
            
            // Filter by status
            const statusFilter = document.getElementById('filter-status').value;
            if (statusFilter) {
                filteredOrders = filteredOrders.filter(order => order.status === statusFilter);
            }
            
            // Filter by date range
            const dateFrom = document.getElementById('filter-date-from').value;
            const dateTo = document.getElementById('filter-date-to').value;
            
            if (dateFrom) {
                filteredOrders = filteredOrders.filter(order => 
                    new Date(order.orderDate) >= new Date(dateFrom)
                );
            }
            
            if (dateTo) {
                filteredOrders = filteredOrders.filter(order => 
                    new Date(order.orderDate) <= new Date(dateTo)
                );
            }
            
            this.renderOrders(filteredOrders);
        } catch (error) {
            console.error('خطا در فیلتر کردن:', error);
        }
    }

    async renderOrders(orders) {
        const container = document.getElementById('orders-container');
        
        if (orders.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-shopping-cart"></i>
                    <h3>هیچ سفارشی ثبت نشده است</h3>
                    <p>اولین سفارش خود را ثبت کنید</p>
                </div>
            `;
            return;
        }

        // Get order items for each order
        const ordersWithItems = await Promise.all(
            orders.map(async (order) => {
                const items = await dbManager.getOrderItemsByOrderId(order.id);
                return { ...order, items };
            })
        );

        container.innerHTML = ordersWithItems.map(order => `
            <div class="order-card">
                <div class="order-header">
                    <div>
                        <span class="order-id">سفارش #${order.id}</span>
                        <div class="order-number">شماره سفارش: ${order.orderNumber}</div>
                    </div>
                    <div class="order-status ${order.status}">${this.getStatusLabel(order.status)}</div>
                </div>
                <div class="order-details">
                    <div class="order-detail">
                        <strong>مشتری:</strong>
                        <span>${order.customerName}</span>
                    </div>
                    <div class="order-detail">
                        <strong>تلفن:</strong>
                        <span>${order.customerPhone}</span>
                    </div>
                    ${order.customerCity ? `
                        <div class="order-detail">
                            <strong>شهر:</strong>
                            <span>${order.customerCity}</span>
                        </div>
                    ` : ''}
                    ${order.customerAddress ? `
                        <div class="order-detail">
                            <strong>آدرس:</strong>
                            <span>${order.customerAddress}</span>
                        </div>
                    ` : ''}
                    <div class="order-detail">
                        <strong>تاریخ سفارش:</strong>
                        <span>${this.formatDate(order.orderDate)}</span>
                    </div>
                    <div class="order-detail">
                        <strong>تاریخ تحویل:</strong>
                        <span>${this.formatDate(order.deliveryDate)}</span>
                    </div>
                    <div class="order-detail">
                        <strong>تعداد آیتم‌ها:</strong>
                        <span>${order.items.length} آیتم</span>
                    </div>
                    ${order.notes ? `
                        <div class="order-detail">
                            <strong>توضیحات:</strong>
                            <span>${order.notes}</span>
                        </div>
                    ` : ''}
                </div>
                ${order.items.length > 0 ? `
                    <div class="order-items-preview">
                        <h5>آیتم‌های سفارش:</h5>
                        <div class="items-list">
                            ${order.items.map(item => `
                                <div class="item-preview">
                                    <span class="item-type">${this.getItemTypeLabel(item.itemType)}</span>
                                    ${item.size ? `<span class="item-size">اندازه: ${item.size}</span>` : ''}
                                    ${item.fabricColor ? `<span class="item-color">رنگ: ${item.fabricColor}</span>` : ''}
                                    <div class="item-codes">
                                        <small>بارکد: ${item.barcode}</small>
                                        <small>کد: ${item.itemCode}</small>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
                <div class="order-actions">
                    <button class="btn btn-secondary" onclick="app.viewOrderDetails(${order.id})">
                        <i class="fas fa-eye"></i> جزئیات
                    </button>
                    <button class="btn btn-secondary" onclick="app.editOrder(${order.id})">
                        <i class="fas fa-edit"></i> ویرایش
                    </button>
                    <button class="btn btn-danger" onclick="app.deleteOrder(${order.id})">
                        <i class="fas fa-trash"></i> حذف
                    </button>
                </div>
            </div>
        `).join('');
    }

    async loadSizes() {
        try {
            const sizes = await dbManager.getAllSizes();
            this.renderSavedSizes(sizes);
            this.updatePresetSizesSelect(sizes);
        } catch (error) {
            console.error('خطا در بارگذاری اندازه‌ها:', error);
        }
    }


    async loadSets() {
        try {
            const sets = await dbManager.getAllSets();
            this.renderSets(sets);
        } catch (error) {
            console.error('خطا در بارگذاری ست‌ها:', error);
        }
    }

    renderSets(sets) {
        const container = document.getElementById('sets-container');
        
        if (sets.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-layer-group"></i>
                    <h3>هیچ ستی تعریف نشده است</h3>
                    <p>اولین ست را اضافه کنید</p>
                </div>
            `;
            return;
        }

        container.innerHTML = sets.map(set => `
            <div class="set-card">
                <div class="card-header">
                    <span class="card-title">${set.name}</span>
                    <div class="card-actions">
                        <button class="btn btn-secondary" onclick="app.editSet(${set.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-danger" onclick="app.deleteSet(${set.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="card-details">
                    <p><strong>دسته‌بندی:</strong> ${set.category}</p>
                    ${set.description ? `<p><strong>توضیحات:</strong> ${set.description}</p>` : ''}
                </div>
            </div>
        `).join('');
    }

    async loadCatalog() {
        try {
            const designs = await dbManager.getAllDesignsWithFiles();
            this.currentDesigns = designs;
            this.renderDesigns(designs);
        } catch (error) {
            console.error('خطا در بارگذاری کاتالوگ:', error);
            this.showNotification('خطا در بارگذاری کاتالوگ', 'error');
        }
    }

    // Render designs in current view mode
    renderDesigns(designs) {
        this.renderGridView(designs);

        // Update stats after rendering
        this.updateCatalogStats();
    }

    // Render grid view
    renderGridView(designs) {
        const container = document.getElementById('catalog-grid-view');
        if (!container) return;

        container.innerHTML = designs.map(design => this.createDesignCard(design)).join('');
    }

    // Create design card
    createDesignCard(design) {
        const isSelected = this.selectedDesigns.has(design.id);
        const statusClass = this.getStatusClass(design.status);
        
        return `
            <div class="design-card ${isSelected ? 'selected' : ''}" data-design-id="${design.id}">
                <div class="design-checkbox">
                    <input type="checkbox" ${isSelected ? 'checked' : ''} 
                           onchange="app.toggleDesignSelection(${design.id})">
                </div>
                <div class="design-card-preview">
                    <img src="${design.file?.preview_png || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzY2NiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIFByZXZpZXc8L3RleHQ+PC9zdmc+'}" 
                         alt="Preview" class="preview-image">
                </div>
                <div class="design-card-info">
                    <div class="design-card-name">${design.file?.original_name || 'نامشخص'}</div>
                    <div class="design-card-code">${design.code || 'بدون کد'}</div>
                    <div class="design-card-type">${design.type || 'نامشخص'}</div>
                    <div class="design-card-tags">
                        ${(design.tags || []).map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>
                    <div class="design-status ${statusClass}">${this.getStatusText(design.status)}</div>
                </div>
                <div class="design-card-actions">
                    <button class="btn btn-sm btn-outline" onclick="app.editDesign(${design.id})" title="ویرایش">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="app.deleteDesign(${design.id})" title="حذف">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    // Get status class for styling
    getStatusClass(status) {
        switch (status) {
            case 'new': return 'new';
            case 'labeled': return 'labeled';
            case 'registered': return 'registered';
            case 'family-linked': return 'family-linked';
            default: return 'new';
        }
    }

    // Get status text
    getStatusText(status) {
        switch (status) {
            case 'new': return 'جدید';
            case 'labeled': return 'برچسب‌گذاری شده';
            case 'registered': return 'ثبت شده';
            case 'family-linked': return 'متصل به خانواده';
            default: return 'نامشخص';
        }
    }

    // Update catalog stats
    updateCatalogStats() {
        const totalElement = document.getElementById('catalog-total');
        const visibleElement = document.getElementById('catalog-visible');
        const selectedElement = document.getElementById('catalog-selected');

        if (totalElement) {
            totalElement.textContent = this.currentDesigns.length;
        }

        if (visibleElement) {
            const visibleDesigns = document.querySelectorAll('#catalog-grid-view .design-card:not([style*="display: none"])').length;
            visibleElement.textContent = visibleDesigns;
        }

        if (selectedElement) {
            selectedElement.textContent = this.selectedDesigns.size;
        }
    }

    // Toggle design selection
    toggleDesignSelection(designId) {
        if (this.selectedDesigns.has(designId)) {
            this.selectedDesigns.delete(designId);
        } else {
            this.selectedDesigns.add(designId);
        }
        this.updateSelectionInfo();
    }

    // Update selection info
    updateSelectionInfo() {
        const selectedCount = document.getElementById('selected-count');
        if (selectedCount) {
            selectedCount.textContent = `${this.selectedDesigns.size} مورد انتخاب شده`;
        }
        
        const editSelectedCount = document.getElementById('edit-selected-count');
        if (editSelectedCount) {
            editSelectedCount.textContent = `${this.selectedDesigns.size} مورد انتخاب شده`;
        }
    }

    // Modal methods
    showModal(title, content) {
        console.log('Showing modal with title:', title);
        const modalTitle = document.getElementById('modal-title');
        const modalBody = document.getElementById('modal-body');
        const modalElement = document.getElementById('customer-modal');

        if (modalTitle && modalBody && modalElement) {
            // Set content first
            modalTitle.textContent = title;
            modalBody.innerHTML = content;

            // Show modal using native dialog API for better compatibility
            modalElement.showModal();

            console.log('Modal should be visible now');
        } else {
            console.error('Modal elements not found:', { modalTitle, modalBody, modalElement });
        }
    }

    closeModal() {
        console.log('Closing modal');
        const modalElement = document.getElementById('customer-modal');
        if (modalElement) {
            // Close modal using native dialog API
            modalElement.close();
            console.log('Modal closed');
        } else {
            console.error('Modal not found');
        }
    }


    showAddSizeModal() {
        const content = `
            <form id="size-form" class="form">
                <div class="form-group">
                    <label for="size-name">نام اندازه:</label>
                    <input type="text" id="size-name" required>
                </div>
                <div class="form-group">
                    <label for="size-category">دسته‌بندی:</label>
                    <select id="size-category" required>
                        <option value="">انتخاب کنید</option>
                        <option value="dress">لباس</option>
                        <option value="suit">کت و شلوار</option>
                        <option value="shirt">پیراهن</option>
                        <option value="pants">شلوار</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="size-description">توضیحات:</label>
                    <textarea id="size-description" rows="3"></textarea>
                </div>
                <button type="submit" class="btn btn-primary">
                    <i class="fas fa-save"></i> ذخیره
                </button>
            </form>
        `;
        
        this.showModal('افزودن اندازه جدید', content);
        
        document.getElementById('size-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const sizeData = {
                name: document.getElementById('size-name').value,
                category: document.getElementById('size-category').value,
                description: document.getElementById('size-description').value
            };
            
            try {
                await dbManager.addSize(sizeData);
                this.showNotification('اندازه با موفقیت اضافه شد', 'success');
                this.closeModal();
                await this.loadSizes();
            } catch (error) {
                this.showNotification('خطا در اضافه کردن اندازه', 'error');
            }
        });
    }

    showAddSetModal() {
        const content = `
            <form id="set-form" class="form">
                <div class="form-group">
                    <label for="set-name">نام ست:</label>
                    <input type="text" id="set-name" required>
                </div>
                <div class="form-group">
                    <label for="set-category">دسته‌بندی:</label>
                    <select id="set-category" required>
                        <option value="">انتخاب کنید</option>
                        <option value="formal">رسمی</option>
                        <option value="casual">راحتی</option>
                        <option value="party">مهمانی</option>
                        <option value="wedding">عروسی</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="set-description">توضیحات:</label>
                    <textarea id="set-description" rows="3"></textarea>
                </div>
                <button type="submit" class="btn btn-primary">
                    <i class="fas fa-save"></i> ذخیره
                </button>
            </form>
        `;
        
        this.showModal('افزودن ست جدید', content);
        
        document.getElementById('set-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const setData = {
                name: document.getElementById('set-name').value,
                category: document.getElementById('set-category').value,
                description: document.getElementById('set-description').value
            };
            
            try {
                await dbManager.addSet(setData);
                this.showNotification('ست با موفقیت اضافه شد', 'success');
                this.closeModal();
                await this.loadSets();
            } catch (error) {
                this.showNotification('خطا در اضافه کردن ست', 'error');
            }
        });
    }

    showAddCatalogModal() {
        const content = `
            <form id="catalog-form" class="form">
                <div class="form-group">
                    <label for="catalog-name">نام محصول:</label>
                    <input type="text" id="catalog-name" required>
                </div>
                <div class="form-group">
                    <label for="catalog-category">دسته‌بندی:</label>
                    <select id="catalog-category" required>
                        <option value="">انتخاب کنید</option>
                        <option value="dress">لباس</option>
                        <option value="suit">کت و شلوار</option>
                        <option value="shirt">پیراهن</option>
                        <option value="pants">شلوار</option>
                        <option value="accessories">اکسسوری</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="catalog-price">قیمت (تومان):</label>
                    <input type="number" id="catalog-price" required min="0">
                </div>
                <div class="form-group">
                    <label for="catalog-description">توضیحات:</label>
                    <textarea id="catalog-description" rows="3"></textarea>
                </div>
                <button type="submit" class="btn btn-primary">
                    <i class="fas fa-save"></i> ذخیره
                </button>
            </form>
        `;
        
        this.showModal('افزودن محصول جدید', content);
        
        document.getElementById('catalog-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const catalogData = {
                name: document.getElementById('catalog-name').value,
                category: document.getElementById('catalog-category').value,
                price: parseFloat(document.getElementById('catalog-price').value),
                description: document.getElementById('catalog-description').value
            };
            
            try {
                await dbManager.addCatalogItem(catalogData);
                this.showNotification('محصول با موفقیت اضافه شد', 'success');
                this.closeModal();
                await this.loadCatalog();
            } catch (error) {
                this.showNotification('خطا در اضافه کردن محصول', 'error');
            }
        });
    }

    // Utility methods
    formatDate(dateString) {
        if (typeof dayjs !== 'undefined') {
            return dayjs(dateString).calendar('jalali').format('YYYY/MM/DD');
        }
        const date = new Date(dateString);
        return date.toLocaleDateString('fa-IR');
    }

    formatPrice(price) {
        return new Intl.NumberFormat('fa-IR').format(price) + ' تومان';
    }

    getOrderTypeLabel(type) {
        const labels = {
            'dress': 'لباس',
            'suit': 'کت و شلوار',
            'shirt': 'پیراهن',
            'pants': 'شلوار'
        };
        return labels[type] || type;
    }

    getItemTypeLabel(type) {
        const labels = {
            'set': 'ست',
            'dress': 'لباس',
            'suit': 'کت و شلوار',
            'shirt': 'پیراهن',
            'pants': 'شلوار'
        };
        return labels[type] || type;
    }

    getStatusLabel(status) {
        const labels = {
            'pending': 'در انتظار',
            'in-progress': 'در حال انجام',
            'completed': 'تکمیل شده'
        };
        return labels[status] || status;
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#48bb78' : type === 'error' ? '#f56565' : '#4299e1'};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            z-index: 1001;
            display: flex;
            align-items: center;
            gap: 10px;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    // CRUD operations for orders
    async editOrder(orderId) {
        // Implementation for editing orders
        this.showNotification('قابلیت ویرایش سفارش در حال توسعه است', 'info');
    }

    async deleteOrder(orderId) {
        if (confirm('آیا از حذف این سفارش اطمینان دارید؟')) {
            try {
                await dbManager.deleteOrder(orderId);
                this.showNotification('سفارش با موفقیت حذف شد', 'success');
                await this.loadOrders();
            } catch (error) {
                this.showNotification('خطا در حذف سفارش', 'error');
            }
        }
    }

    // CRUD operations for sizes

    async deleteSize(sizeId) {
        if (confirm('آیا از حذف این اندازه اطمینان دارید؟')) {
            try {
                await dbManager.deleteSize(sizeId);
                this.showNotification('اندازه با موفقیت حذف شد', 'success');
                await this.loadSizes();
            } catch (error) {
                this.showNotification('خطا در حذف اندازه', 'error');
            }
        }
    }

    // CRUD operations for sets
    async editSet(setId) {
        this.showNotification('قابلیت ویرایش ست در حال توسعه است', 'info');
    }

    async deleteSet(setId) {
        if (confirm('آیا از حذف این ست اطمینان دارید؟')) {
            try {
                await dbManager.deleteSet(setId);
                this.showNotification('ست با موفقیت حذف شد', 'success');
                await this.loadSets();
            } catch (error) {
                this.showNotification('خطا در حذف ست', 'error');
            }
        }
    }

    // CRUD operations for catalog
    async editCatalogItem(catalogId) {
        this.showNotification('قابلیت ویرایش محصول در حال توسعه است', 'info');
    }

    async deleteCatalogItem(catalogId) {
        if (confirm('آیا از حذف این محصول اطمینان دارید؟')) {
            try {
                await dbManager.deleteCatalogItem(catalogId);
                this.showNotification('محصول با موفقیت حذف شد', 'success');
                await this.loadCatalog();
            } catch (error) {
                this.showNotification('خطا در حذف محصول', 'error');
            }
        }
    }

    // Sample data methods
    async loadSampleData() {
        if (confirm('آیا می‌خواهید داده‌های نمونه را بارگذاری کنید؟ این کار داده‌های موجود را پاک نمی‌کند.')) {
            try {
                const success = await window.loadSampleData();
                if (success) {
                    this.showNotification('داده‌های نمونه با موفقیت بارگذاری شدند', 'success');
                    // Reload all data
                    await this.loadInitialData();
                } else {
                    this.showNotification('خطا در بارگذاری داده‌های نمونه', 'error');
                }
            } catch (error) {
                console.error('خطا در بارگذاری داده‌های نمونه:', error);
                this.showNotification('خطا در بارگذاری داده‌های نمونه', 'error');
            }
        }
    }

    // Database reset method
    async resetDatabase() {
        if (confirm('آیا مطمئن هستید که می‌خواهید تمام داده‌ها را پاک کنید؟ این کار غیرقابل بازگشت است!')) {
            try {
                await dbManager.resetDatabase();
                this.showNotification('پایگاه داده پاک شد. صفحه را رفرش کنید.', 'success');
                // Reload the page after a short delay
                setTimeout(() => {
                    window.location.reload();
                }, 2000);
            } catch (error) {
                console.error('خطا در پاک کردن پایگاه داده:', error);
                this.showNotification('خطا در پاک کردن پایگاه داده', 'error');
            }
        }
    }

    // Dimensions Modal Methods
    async openDimensionsModal(button) {
        const modal = document.getElementById('dimensions-modal');
        const sizeInput = button.closest('.form-group').querySelector('input[name="size"]');
        
        // Store reference to the size input for later use
        this.currentSizeInput = sizeInput;
        
        // Clear form
        document.getElementById('dimensions-form').reset();
        
        // Load preset sizes before showing modal
        await this.loadPresetSizesForModal();
        
        // Show modal
        modal.classList.add('active');
        
        // Add click outside to close
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeDimensionsModal();
            }
        });
        
        // Focus on first input
        document.getElementById('fabric-length').focus();
    }

    async loadPresetSizesForModal() {
        try {
            const sizes = await dbManager.getAllSizes();
            this.updatePresetSizesSelect(sizes);
        } catch (error) {
            console.error('Error loading preset sizes for modal:', error);
        }
    }

    closeDimensionsModal() {
        const modal = document.getElementById('dimensions-modal');
        modal.classList.remove('active');
        this.currentSizeInput = null;
    }

    async saveDimensions() {
        const form = document.getElementById('dimensions-form');
        const formData = new FormData(form);
        
        // Get preset size ID if selected
        const presetSizeId = formData.get('presetSize');
        
        const dimensions = {
            length: parseFloat(formData.get('fabricLength')) || 0,
            width: parseFloat(formData.get('fabricWidth')) || 0,
            notes: formData.get('fabricNotes') || ''
        };
        
        // Validate dimensions
        if (dimensions.length <= 0 || dimensions.width <= 0) {
            this.showNotification('لطفاً مقادیر صحیح برای طول و عرض وارد کنید', 'error');
            return;
        }
        
        try {
            let finalDimensions = dimensions;
            
            // If preset size is selected, create a copy with modified values
            if (presetSizeId) {
                const presetSize = await dbManager.getSize(parseInt(presetSizeId));
                if (presetSize) {
                    // Create a copy of preset size with modified dress length and width
                    finalDimensions = {
                        ...presetSize,
                        dressLength: dimensions.length,
                        dressWidth: dimensions.width,
                        notes: dimensions.notes,
                        presetSizeId: parseInt(presetSizeId), // Reference to original preset
                        isModified: true, // Flag to indicate this is a modified copy
                        modifiedAt: new Date().toISOString()
                    };
                    
                    // Remove the original ID to create a new entry
                    delete finalDimensions.id;
                }
            }
            
            // Update the size input with formatted dimensions
            if (this.currentSizeInput) {
                const sizeText = `${dimensions.length} × ${dimensions.width} سانتی‌متر`;
                this.currentSizeInput.value = sizeText;
                
                // Store complete dimensions data in a data attribute for later use
                this.currentSizeInput.dataset.dimensions = JSON.stringify(finalDimensions);
                
                // Store preset reference if applicable
                if (presetSizeId) {
                    this.currentSizeInput.dataset.presetSizeId = presetSizeId;
                }
            }
            
            // Close modal
            this.closeDimensionsModal();
            
            // Show success message
            const message = presetSizeId ? 
                'اندازه‌ها با موفقیت ذخیره شدند (بر اساس اندازه از پیش تعریف شده)' : 
                'اندازه‌ها با موفقیت ذخیره شدند';
            this.showNotification(message, 'success');
            
        } catch (error) {
            console.error('Error saving dimensions:', error);
            this.showNotification('خطا در ذخیره اندازه‌ها', 'error');
        }
    }

    // Advanced Sizes Methods
    async openAdvancedSizes() {
        // Get the selected preset size from the modal
        const presetSizeSelect = document.getElementById('preset-size');
        const selectedSizeId = presetSizeSelect ? presetSizeSelect.value : null;
        
        // Close the dimensions modal
        this.closeDimensionsModal();
        
        // Switch to sizes tab
        this.switchTab('sizes');
        
        // If a preset size is selected, load it into the sizes form
        if (selectedSizeId) {
            try {
                await this.loadPresetSizeToSizesForm(selectedSizeId);
                this.showNotification(`اندازه انتخاب شده به فرم اندازه‌ها منتقل شد`, 'success');
            } catch (error) {
                console.error('Error loading preset size to sizes form:', error);
                this.showNotification('خطا در بارگذاری اندازه انتخاب شده', 'error');
            }
        } else {
            this.showNotification('به تب اندازه‌ها منتقل شدید', 'info');
        }
    }

    async loadPresetSize(sizeId) {
        if (!sizeId) return;
        
        try {
            // Load preset size from database
            const size = await dbManager.getSize(parseInt(sizeId));
            if (size) {
                const lengthInput = document.getElementById('fabric-length');
                const widthInput = document.getElementById('fabric-width');
                const notesInput = document.getElementById('fabric-notes');
                
                if (lengthInput) lengthInput.value = size.dressLength || '';
                if (widthInput) widthInput.value = size.dressWidth || '';
                if (notesInput) notesInput.value = size.notes || '';
                
                this.showNotification(`اندازه "${size.name}" بارگذاری شد`, 'info');
            } else {
                this.showNotification('اندازه انتخاب شده یافت نشد', 'error');
            }
        } catch (error) {
            console.error('Error loading preset size:', error);
            this.showNotification('خطا در بارگذاری اندازه از پیش تعریف شده', 'error');
        }
    }

    async loadPresetSizeToSizesForm(sizeId) {
        if (!sizeId) return;
        
        try {
            // Load preset size from database
            const size = await dbManager.getSize(parseInt(sizeId));
            if (size) {
                // Fill all the size form fields with the preset size data
                const form = document.getElementById('sizes-form');
                if (form) {
                    // Main dress measurements
                    const dressLengthInput = document.getElementById('dress-length');
                    const dressWidthInput = document.getElementById('dress-width');
                    
                    // Pendulum measurements
                    const pendulumLengthInput = document.getElementById('pendulum-length');
                    const pendulumWidthInput = document.getElementById('pendulum-width');
                    
                    // Sleeve and panel measurements
                    const sleeveSizeInput = document.getElementById('sleeve-size');
                    const panelSizeInput = document.getElementById('panel-size');
                    
                    // Collar measurements
                    const collarWidthInput = document.getElementById('collar-width');
                    const collarLengthInput = document.getElementById('collar-length');
                    
                    // Distance measurements
                    const skirtDistanceInput = document.getElementById('skirt-distance');
                    const pendulumCuffDistanceInput = document.getElementById('pendulum-cuff-distance');
                    const fabricSideDistanceInput = document.getElementById('fabric-side-distance');
                    const fabricTopDistanceInput = document.getElementById('fabric-top-distance');
                    
                    // Additional information
                    const sizeNameInput = document.getElementById('size-name');
                    const sizeNotesInput = document.getElementById('size-notes');
                    
                    // Fill the form fields
                    if (dressLengthInput) dressLengthInput.value = size.dressLength || '';
                    if (dressWidthInput) dressWidthInput.value = size.dressWidth || '';
                    if (pendulumLengthInput) pendulumLengthInput.value = size.pendulumLength || '';
                    if (pendulumWidthInput) pendulumWidthInput.value = size.pendulumWidth || '';
                    if (sleeveSizeInput) sleeveSizeInput.value = size.sleeveSize || '';
                    if (panelSizeInput) panelSizeInput.value = size.panelSize || '';
                    if (collarWidthInput) collarWidthInput.value = size.collarWidth || '';
                    if (collarLengthInput) collarLengthInput.value = size.collarLength || '';
                    if (skirtDistanceInput) skirtDistanceInput.value = size.skirtDistance || '';
                    if (pendulumCuffDistanceInput) pendulumCuffDistanceInput.value = size.pendulumCuffDistance || '';
                    if (fabricSideDistanceInput) fabricSideDistanceInput.value = size.fabricSideDistance || '';
                    if (fabricTopDistanceInput) fabricTopDistanceInput.value = size.fabricTopDistance || '';
                    if (sizeNameInput) sizeNameInput.value = size.name ? `${size.name} (کپی)` : '';
                    if (sizeNotesInput) sizeNotesInput.value = size.notes || '';
                    
                    // Clear any editing state
                    delete form.dataset.editingSizeId;
                }
            } else {
                this.showNotification('اندازه انتخاب شده یافت نشد', 'error');
            }
        } catch (error) {
            console.error('Error loading preset size to sizes form:', error);
            this.showNotification('خطا در بارگذاری اندازه از پیش تعریف شده', 'error');
        }
    }

    // Size Management Methods
    async handleSizeSubmit() {
        const form = document.getElementById('sizes-form');
        const formData = new FormData(form);
        
        const sizeData = {
            name: formData.get('sizeName') || 'اندازه بدون نام',
            dressLength: parseFloat(formData.get('dressLength')) || 0,
            dressWidth: parseFloat(formData.get('dressWidth')) || 0,
            pendulumLength: parseFloat(formData.get('pendulumLength')) || 0,
            pendulumWidth: parseFloat(formData.get('pendulumWidth')) || 0,
            sleeveSize: parseFloat(formData.get('sleeveSize')) || 0,
            panelSize: parseFloat(formData.get('panelSize')) || 0,
            collarWidth: parseFloat(formData.get('collarWidth')) || 0,
            collarLength: parseFloat(formData.get('collarLength')) || 0,
            skirtDistance: parseFloat(formData.get('skirtDistance')) || 0,
            pendulumCuffDistance: parseFloat(formData.get('pendulumCuffDistance')) || 0,
            fabricSideDistance: parseFloat(formData.get('fabricSideDistance')) || 0,
            fabricTopDistance: parseFloat(formData.get('fabricTopDistance')) || 0,
            notes: formData.get('sizeNotes') || '',
            updatedAt: new Date().toISOString()
        };
        
        try {
            const editingSizeId = form.dataset.editingSizeId;
            
            if (editingSizeId) {
                // Update existing size
                sizeData.id = parseInt(editingSizeId);
                await dbManager.updateSize(sizeData);
                this.showNotification('اندازه با موفقیت به‌روزرسانی شد', 'success');
                delete form.dataset.editingSizeId;
            } else {
                // Create new size
                sizeData.createdAt = new Date().toISOString();
                const sizeId = await dbManager.saveSize(sizeData);
                this.showNotification('اندازه با موفقیت ذخیره شد', 'success');
            }
            
            this.clearSizesForm();
            this.loadSavedSizes();
        } catch (error) {
            console.error('Error saving size:', error);
            this.showNotification('خطا در ذخیره اندازه', 'error');
        }
    }

    clearSizesForm() {
        const form = document.getElementById('sizes-form');
        if (form) {
            form.reset();
            delete form.dataset.editingSizeId;
        }
    }

    async loadSavedSizes() {
        try {
            const sizes = await dbManager.getAllSizes();
            this.renderSavedSizes(sizes);
            this.updatePresetSizesSelect(sizes);
        } catch (error) {
            console.error('Error loading saved sizes:', error);
        }
    }

    renderSavedSizes(sizes) {
        const container = document.getElementById('saved-sizes-container');
        
        if (!container) {
            console.warn('saved-sizes-container element not found');
            return;
        }
        
        if (sizes.length === 0) {
            container.innerHTML = '';
            return;
        }
        
        container.innerHTML = sizes.map(size => `
            <div class="size-card" data-size-id="${size.id}">
                <div class="size-card-header">
                    <h4 class="size-card-title">${size.name}</h4>
                    <div class="size-card-actions">
                        <button class="btn btn-sm btn-outline edit-size-btn" data-size-id="${size.id}">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger delete-size-btn" data-size-id="${size.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="size-card-content">
                    <div class="size-card-item">
                        <span class="label">طول لباس:</span>
                        <span class="value">${size.dressLength} سانتی‌متر</span>
                    </div>
                    <div class="size-card-item">
                        <span class="label">عرض لباس:</span>
                        <span class="value">${size.dressWidth} سانتی‌متر</span>
                    </div>
                    <div class="size-card-item">
                        <span class="label">طول پندول:</span>
                        <span class="value">${size.pendulumLength} سانتی‌متر</span>
                    </div>
                    <div class="size-card-item">
                        <span class="label">عرض پندول:</span>
                        <span class="value">${size.pendulumWidth} سانتی‌متر</span>
                    </div>
                    <div class="size-card-item">
                        <span class="label">اندازه آستین:</span>
                        <span class="value">${size.sleeveSize} سانتی‌متر</span>
                    </div>
                    <div class="size-card-item">
                        <span class="label">اندازه پانچک:</span>
                        <span class="value">${size.panelSize} سانتی‌متر</span>
                    </div>
                </div>
                ${size.notes ? `<div class="size-card-notes">${size.notes}</div>` : ''}
            </div>
        `).join('');
    }

    updatePresetSizesSelect(sizes) {
        const select = document.getElementById('preset-size');
        
        if (!select) {
            console.warn('preset-size element not found');
            return;
        }
        
        const currentValue = select.value;
        
        select.innerHTML = '<option value="">انتخاب اندازه...</option>' +
            sizes.map(size => `<option value="${size.id}">${size.name}</option>`).join('');
        
        // Restore previous selection if it still exists
        if (currentValue && sizes.find(s => s.id === currentValue)) {
            select.value = currentValue;
        }
    }

    async editSize(sizeId) {
        try {
            const size = await dbManager.getSize(parseInt(sizeId));
            if (size) {
                // Fill form with size data
                const form = document.getElementById('sizes-form');
                if (form) {
                    // Map size data to form fields
                    const fieldMapping = {
                        'dress-length': size.dressLength,
                        'dress-width': size.dressWidth,
                        'pendulum-length': size.pendulumLength,
                        'pendulum-width': size.pendulumWidth,
                        'sleeve-size': size.sleeveSize,
                        'panel-size': size.panelSize,
                        'collar-width': size.collarWidth,
                        'collar-length': size.collarLength,
                        'skirt-distance': size.skirtDistance,
                        'pendulum-cuff-distance': size.pendulumCuffDistance,
                        'fabric-side-distance': size.fabricSideDistance,
                        'fabric-top-distance': size.fabricTopDistance,
                        'size-name': size.name,
                        'size-notes': size.notes
                    };
                    
                    // Fill form fields
                    Object.keys(fieldMapping).forEach(fieldId => {
                        const input = document.getElementById(fieldId);
                        if (input) {
                            input.value = fieldMapping[fieldId] || '';
                        }
                    });
                    
                    // Store the size ID for update
                    form.dataset.editingSizeId = sizeId;
                }
                
                // Switch to sizes tab
                this.switchTab('sizes');
                this.showNotification('اندازه برای ویرایش بارگذاری شد', 'info');
            }
        } catch (error) {
            console.error('Error loading size for edit:', error);
            this.showNotification('خطا در بارگذاری اندازه', 'error');
        }
    }

    async deleteSize(sizeId) {
        if (confirm('آیا مطمئن هستید که می‌خواهید این اندازه را حذف کنید؟')) {
            try {
                await dbManager.deleteSize(parseInt(sizeId));
                this.showNotification('اندازه با موفقیت حذف شد', 'success');
                this.loadSavedSizes();
            } catch (error) {
                console.error('Error deleting size:', error);
                this.showNotification('خطا در حذف اندازه', 'error');
            }
        }
    }

    // Customer Management Methods
    showCustomerSearchModal() {
        const content = `
            <div class="enhanced-customer-search">
                <div class="search-header">
                    <h3><i class="fas fa-search"></i> جستجوی مشتری</h3>
                    <p>برای انتخاب مشتری، نام، شماره تلفن، شهر یا آدرس را جستجو کنید</p>
                </div>
                
                <div class="search-form">
                    <div class="search-input-group">
                        <input type="text" id="customer-search-input" placeholder="نام، شماره تلفن، شهر یا آدرس...">
                        <button type="button" class="btn btn-primary" onclick="app.searchCustomers()">
                            <i class="fas fa-search"></i> جستجو
                        </button>
                    </div>
                    <div class="search-actions">
                        <button type="button" class="btn btn-outline btn-sm" onclick="app.clearSearchResults()" title="پاک کردن نتایج">
                            <i class="fas fa-eraser"></i> پاک کردن
                        </button>
                    </div>
                </div>
                
                <div id="customer-search-results" class="customer-search-results">
                    <div class="search-placeholder">
                        <i class="fas fa-search"></i>
                        <p>برای شروع جستجو، عبارت مورد نظر را وارد کنید</p>
                    </div>
                </div>
            </div>
        `;
        
        this.showModal('جستجوی مشتری', content);
        
        // Add event listener for Enter key
        const searchInput = document.getElementById('customer-search-input');
        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.searchCustomers();
                }
            });
            
            // Focus on input
            setTimeout(() => {
                searchInput.focus();
            }, 100);
        }
    }

    async searchCustomers() {
        const query = document.getElementById('customer-search-input').value.trim();
        const resultsContainer = document.getElementById('customer-search-results');
        
        console.log('App: Searching customers with query:', query);
        
        if (!query) {
            resultsContainer.innerHTML = `
                <div class="search-placeholder">
                    <i class="fas fa-search"></i>
                    <p>لطفاً عبارت جستجو را وارد کنید</p>
                </div>
            `;
            return;
        }

        try {
            console.log('App: Calling database search...');
            const customers = await dbManager.searchCustomers(query);
            console.log('App: Search returned customers:', customers);
            
            if (customers.length === 0) {
                resultsContainer.innerHTML = `
                    <div class="no-results">
                        <i class="fas fa-search"></i>
                        <h4>هیچ مشتری یافت نشد</h4>
                        <p>لطفاً عبارت جستجو را تغییر دهید یا مشتری جدیدی اضافه کنید</p>
                    </div>
                `;
                return;
            }

            // Get order counts for each customer
            const customersWithOrders = await Promise.all(
                customers.map(async (customer) => {
                    const orders = await dbManager.getCustomerOrders(customer.id);
                    return { ...customer, ordersCount: orders.length };
                })
            );

            resultsContainer.innerHTML = `
                <div class="search-results-header">
                    <h4><i class="fas fa-users"></i> نتایج جستجو (${customersWithOrders.length} مشتری)</h4>
                </div>
                <div class="search-results-list">
                    ${customersWithOrders.map(customer => `
                        <div class="customer-search-card" onclick="app.selectCustomer(${customer.id})">
                            <div class="customer-avatar">
                                <i class="fas fa-user-circle"></i>
                            </div>
                            <div class="customer-info">
                                <h5>${customer.name}</h5>
                                <p class="customer-phone"><i class="fas fa-phone"></i> ${customer.phone}</p>
                                ${customer.city ? `<p class="customer-location"><i class="fas fa-map-marker-alt"></i> ${customer.city}</p>` : ''}
                                ${customer.address ? `<p class="customer-address"><i class="fas fa-home"></i> ${customer.address}</p>` : ''}
                                <div class="customer-meta">
                                    <span class="orders-count">${customer.ordersCount} سفارش</span>
                                    <span class="member-since">عضو از ${this.formatDate(customer.createdAt)}</span>
                                </div>
                            </div>
                            <div class="customer-actions">
                                <button class="btn btn-outline btn-sm" onclick="event.stopPropagation(); app.viewCustomerHistory(${customer.id})" title="مشاهده سوابق">
                                    <i class="fas fa-history"></i>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        } catch (error) {
            console.error('Error searching customers:', error);
            this.showNotification('خطا در جستجوی مشتریان', 'error');
        }
    }

    // Clear search results
    clearSearchResults() {
        const resultsContainer = document.getElementById('customer-search-results');
        const searchInput = document.getElementById('customer-search-input');
        
        if (resultsContainer) {
            resultsContainer.innerHTML = `
                <div class="search-placeholder">
                    <i class="fas fa-search"></i>
                    <p>برای شروع جستجو، عبارت مورد نظر را وارد کنید</p>
                </div>
            `;
        }
        
        if (searchInput) {
            searchInput.value = '';
            searchInput.focus();
        }
    }

    async selectCustomer(customerId) {
        try {
            const customer = await dbManager.getCustomer(customerId);
            if (customer) {
                // Fill form with customer data
                document.getElementById('customer-name').value = customer.name;
                document.getElementById('customer-phone').value = customer.phone;
                document.getElementById('customer-city').value = customer.city || '';
                document.getElementById('customer-address').value = customer.address || '';
                
                // Show customer history button
                document.getElementById('view-customer-history-btn').style.display = 'inline-block';
                document.getElementById('view-customer-history-btn').dataset.customerId = customerId;
                
                // Show customer info display
                await this.displayCustomerInfo(customer);
                
                this.closeModal();
                this.showNotification(`اطلاعات مشتری "${customer.name}" بارگذاری شد`, 'success');
            }
        } catch (error) {
            console.error('Error selecting customer:', error);
            this.showNotification('خطا در انتخاب مشتری', 'error');
        }
    }

    // Clear customer form
    clearCustomerForm() {
        document.getElementById('customer-name').value = '';
        document.getElementById('customer-phone').value = '';
        document.getElementById('customer-city').value = '';
        document.getElementById('customer-address').value = '';
        
        // Hide customer history button
        document.getElementById('view-customer-history-btn').style.display = 'none';
        delete document.getElementById('view-customer-history-btn').dataset.customerId;
        
        // Hide customer info display
        document.getElementById('customer-info-display').style.display = 'none';
        
        this.showNotification('فرم مشتری پاک شد', 'info');
    }

    // Display customer information
    async displayCustomerInfo(customer) {
        try {
            // Get customer orders count
            const orders = await dbManager.getCustomerOrders(customer.id);
            
            // Update display elements
            document.getElementById('display-customer-name').textContent = customer.name;
            document.getElementById('display-customer-phone').textContent = customer.phone;
            document.getElementById('display-customer-location').textContent = 
                customer.city ? `${customer.city}${customer.address ? ' - ' + customer.address : ''}` : 
                customer.address || 'آدرس ثبت نشده';
            document.getElementById('display-order-count').textContent = `${orders.length} سفارش`;
            document.getElementById('display-member-since').textContent = 
                `عضو از ${this.formatDate(customer.createdAt)}`;
            
            // Show the display
            document.getElementById('customer-info-display').style.display = 'block';
            
        } catch (error) {
            console.error('Error displaying customer info:', error);
        }
    }

    // Filter customers by city
    async filterCustomersByCity(city) {
        try {
            if (!city) {
                this.renderCustomers(this.allCustomers || []);
                return;
            }
            
            const filteredCustomers = (this.allCustomers || []).filter(customer => 
                customer.city && customer.city.toLowerCase().includes(city.toLowerCase())
            );
            
            await this.renderCustomers(filteredCustomers);
        } catch (error) {
            console.error('Error filtering customers by city:', error);
        }
    }

    async showCustomerHistoryModal() {
        const customerId = document.getElementById('view-customer-history-btn').dataset.customerId;
        if (!customerId) {
            this.showNotification('ابتدا مشتری را انتخاب کنید', 'error');
            return;
        }

        try {
            const customer = await dbManager.getCustomer(customerId);
            const orders = await dbManager.getCustomerOrders(customerId);
            
            // Calculate customer statistics
            const totalAmount = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
            const averageOrderValue = orders.length > 0 ? totalAmount / orders.length : 0;
            const lastOrderDate = orders.length > 0 ? Math.max(...orders.map(o => new Date(o.createdAt || o.orderDate))) : null;
            
            const content = `
                <div class="enhanced-customer-history">
                    <div class="customer-profile-section">
                        <div class="customer-avatar-large">
                            <i class="fas fa-user-circle"></i>
                        </div>
                        <div class="customer-profile-info">
                            <h3>${customer.name}</h3>
                            <p class="customer-phone"><i class="fas fa-phone"></i> ${customer.phone}</p>
                            ${customer.city ? `<p class="customer-location"><i class="fas fa-map-marker-alt"></i> ${customer.city}</p>` : ''}
                            ${customer.address ? `<p class="customer-address"><i class="fas fa-home"></i> ${customer.address}</p>` : ''}
                            <p class="member-since"><i class="fas fa-calendar"></i> عضو از ${this.formatDate(customer.createdAt)}</p>
                        </div>
                    </div>
                    
                    <div class="customer-stats-section">
                        <div class="stat-item">
                            <div class="stat-icon">
                                <i class="fas fa-shopping-cart"></i>
                            </div>
                            <div class="stat-content">
                                <h4>${orders.length}</h4>
                                <p>کل سفارشات</p>
                            </div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-icon">
                                <i class="fas fa-money-bill-wave"></i>
                            </div>
                            <div class="stat-content">
                                <h4>${totalAmount.toLocaleString()}</h4>
                                <p>کل مبلغ (تومان)</p>
                            </div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-icon">
                                <i class="fas fa-chart-line"></i>
                            </div>
                            <div class="stat-content">
                                <h4>${Math.round(averageOrderValue).toLocaleString()}</h4>
                                <p>میانگین سفارش (تومان)</p>
                            </div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-icon">
                                <i class="fas fa-clock"></i>
                            </div>
                            <div class="stat-content">
                                <h4>${lastOrderDate ? this.formatDate(new Date(lastOrderDate)) : 'ندارد'}</h4>
                                <p>آخرین سفارش</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="orders-history-section">
                        <div class="section-header">
                            <h4><i class="fas fa-history"></i> سوابق سفارشات</h4>
                            <span class="orders-count">${orders.length} سفارش</span>
                        </div>
                        
                        ${orders.length === 0 ? 
                            '<div class="no-orders"><i class="fas fa-shopping-cart"></i><p>هیچ سفارشی ثبت نشده است</p></div>' :
                            `<div class="orders-list">${orders.map(order => `
                                <div class="order-history-item">
                                    <div class="order-header">
                                        <div class="order-id">
                                            <i class="fas fa-hashtag"></i>
                                            <span>سفارش #${order.id}</span>
                                        </div>
                                        <div class="order-date">
                                            <i class="fas fa-calendar"></i>
                                            <span>${this.formatDate(order.createdAt || order.orderDate)}</span>
                                        </div>
                                    </div>
                                    <div class="order-details">
                                        <div class="order-items">
                                            <i class="fas fa-list"></i>
                                            <span>${order.items ? order.items.length : 0} آیتم</span>
                                        </div>
                                        <div class="order-amount">
                                            <i class="fas fa-money-bill"></i>
                                            <span>${(order.totalAmount || 0).toLocaleString()} تومان</span>
                                        </div>
                                    </div>
                                    <div class="order-actions">
                                        <button class="btn btn-outline btn-sm" onclick="app.viewOrderDetails(${order.id})">
                                            <i class="fas fa-eye"></i> جزئیات
                                        </button>
                                    </div>
                                </div>
                            `).join('')}</div>`
                        }
                    </div>
                </div>
            `;
            
            this.showModal(`سوابق مشتری: ${customer.name}`, content);
        } catch (error) {
            console.error('Error loading customer history:', error);
            this.showNotification('خطا در بارگذاری سوابق مشتری', 'error');
        }
    }

    async viewCustomerHistory(customerId) {
        try {
            const customer = await dbManager.getCustomer(customerId);
            const orders = await dbManager.getCustomerOrders(customerId);
            
            const content = `
                <div class="customer-history-container">
                    <div class="customer-summary">
                        <h3><i class="fas fa-user"></i> ${customer.name}</h3>
                        <p><i class="fas fa-phone"></i> ${customer.phone}</p>
                        ${customer.city ? `<p><i class="fas fa-map-marker-alt"></i> ${customer.city}</p>` : ''}
                        ${customer.address ? `<p><i class="fas fa-home"></i> ${customer.address}</p>` : ''}
                        <p><i class="fas fa-calendar"></i> عضو از: ${this.formatDate(customer.createdAt)}</p>
                    </div>
                    
                    <div class="orders-history">
                        <h4><i class="fas fa-shopping-cart"></i> سوابق سفارشات (${orders.length} سفارش)</h4>
                        <div class="orders-list">
                            ${orders.length === 0 ? 
                                '<p class="text-muted">هیچ سفارشی ثبت نشده است</p>' :
                                orders.map(order => `
                                    <div class="order-history-item">
                                        <div class="order-info">
                                            <h5>سفارش #${order.id} - ${order.orderNumber}</h5>
                                            <p><i class="fas fa-calendar"></i> تاریخ سفارش: ${this.formatDate(order.orderDate)}</p>
                                            <p><i class="fas fa-truck"></i> تاریخ تحویل: ${this.formatDate(order.deliveryDate)}</p>
                                            <p><i class="fas fa-info-circle"></i> وضعیت: ${this.getStatusLabel(order.status)}</p>
                                            ${order.notes ? `<p><i class="fas fa-sticky-note"></i> توضیحات: ${order.notes}</p>` : ''}
                                        </div>
                                    </div>
                                `).join('')
                            }
                        </div>
                    </div>
                </div>
            `;
            
            this.showModal(`سوابق مشتری: ${customer.name}`, content);
        } catch (error) {
            console.error('Error loading customer history:', error);
            this.showNotification('خطا در بارگذاری سوابق مشتری', 'error');
        }
    }

    // Customer Tab Management
    async loadCustomers() {
        try {
            const customers = await dbManager.getAllCustomers();
            console.log('Loaded customers:', customers); // Debug log
            this.allCustomers = customers; // Store for filtering
            await this.renderCustomers(customers);
            await this.updateCustomerStatistics(customers);
        } catch (error) {
            console.error('خطا در بارگذاری مشتریان:', error);
            this.showNotification('خطا در بارگذاری مشتریان', 'error');
        }
    }

    switchCustomerView(view) {
        const gridViewBtn = document.getElementById('grid-view-customers');
        const tableViewBtn = document.getElementById('table-view-customers');
        const gridContainer = document.getElementById('customers-container');
        const tableContainer = document.getElementById('customers-table-container');

        if (view === 'grid') {
            gridViewBtn.classList.add('active');
            tableViewBtn.classList.remove('active');
            gridContainer.style.display = 'block';
            tableContainer.style.display = 'none';
        } else if (view === 'table') {
            gridViewBtn.classList.remove('active');
            tableViewBtn.classList.add('active');
            gridContainer.style.display = 'none';
            tableContainer.style.display = 'block';
            this.initializeCustomersTable();
        }
    }

    async initializeCustomersTable() {
        try {
            const customers = await dbManager.getAllCustomers();
            
            // Destroy existing table if it exists
            if (this.customersTable) {
                this.customersTable.destroy();
            }

            // Create Grid.js table
            this.customersTable = new gridjs.Grid({
                columns: [
                    { name: 'نام', id: 'name', sort: true },
                    { name: 'شماره تلفن', id: 'phone', sort: true },
                    { name: 'شهر', id: 'city', sort: true },
                    { name: 'تاریخ ثبت', id: 'created_at', sort: true, formatter: (cell) => this.formatDate(cell) },
                    { 
                        name: 'عملیات', 
                        id: 'actions',
                        formatter: (cell, row) => {
                            return gridjs.html(`
                                <div class="table-actions">
                                    <button class="btn btn-sm btn-outline" onclick="app.editCustomer(${row.cells[0].data})" title="ویرایش">
                                        <i class="fas fa-edit"></i>
                                    </button>
                                    <button class="btn btn-sm btn-outline" onclick="app.viewCustomerHistory(${row.cells[0].data})" title="سوابق">
                                        <i class="fas fa-history"></i>
                                    </button>
                                    <button class="btn btn-sm btn-danger" onclick="app.deleteCustomer(${row.cells[0].data})" title="حذف">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                            `);
                        }
                    }
                ],
                data: customers.map(customer => [
                    customer.name,
                    customer.phone,
                    customer.city || 'نامشخص',
                    customer.created_at,
                    customer.id
                ]),
                search: true,
                pagination: {
                    limit: 10
                },
                sort: true,
                language: {
                    search: {
                        placeholder: 'جستجو در مشتریان...'
                    },
                    pagination: {
                        previous: 'قبلی',
                        next: 'بعدی',
                        showing: 'نمایش',
                        results: 'نتیجه'
                    }
                }
            }).render(document.getElementById('customers-table-container'));

        } catch (error) {
            console.error('Error initializing customers table:', error);
            this.showNotification('خطا در ایجاد جدول مشتریان', 'error');
        }
    }

    // Update customer statistics
    async updateCustomerStatistics(customers) {
        try {
            // Update total customers
            document.getElementById('total-customers').textContent = customers.length;
            
            // Calculate total orders
            let totalOrders = 0;
            for (const customer of customers) {
                const orders = await dbManager.getCustomerOrders(customer.id);
                totalOrders += orders.length;
            }
            document.getElementById('total-orders').textContent = totalOrders;
            
            // Calculate unique cities
            const cities = new Set(customers.map(c => c.city).filter(city => city));
            document.getElementById('cities-count').textContent = cities.size;
            
        } catch (error) {
            console.error('Error updating customer statistics:', error);
        }
    }

    async searchCustomersInTab(query) {
        console.log('App: Searching customers in tab with query:', query);
        
        if (!query.trim()) {
            console.log('App: Empty query, showing all customers');
            await this.renderCustomers(this.allCustomers || []);
            return;
        }

        try {
            console.log('App: Calling database search for tab...');
            const results = await dbManager.searchCustomers(query);
            console.log('App: Tab search returned customers:', results);
            await this.renderCustomers(results);
        } catch (error) {
            console.error('خطا در جستجو:', error);
            this.showNotification('خطا در جستجوی مشتریان', 'error');
        }
    }

    async renderCustomers(customers) {
        const container = document.getElementById('customers-container');
        console.log('Rendering customers:', customers); // Debug log
        
        if (!container) {
            console.error('customers-container element not found');
            return;
        }
        
        if (customers.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-users"></i>
                    <h3>هیچ مشتری ثبت نشده است</h3>
                    <p>اولین مشتری را اضافه کنید</p>
                </div>
            `;
            return;
        }

        // Render customers with enhanced information
        const customersWithOrders = await Promise.all(
            customers.map(async (customer) => {
                const orders = await dbManager.getCustomerOrders(customer.id);
                return { ...customer, ordersCount: orders.length };
            })
        );

        container.innerHTML = customersWithOrders.map(customer => `
            <div class="customer-card">
                <div class="customer-header">
                    <div class="customer-avatar">
                        <i class="fas fa-user-circle"></i>
                    </div>
                    <div class="customer-basic-info">
                        <h4>${customer.name}</h4>
                        <p class="customer-phone"><i class="fas fa-phone"></i> ${customer.phone}</p>
                    </div>
                    <div class="customer-stats-mini">
                        <span class="order-count">${customer.ordersCount} سفارش</span>
                    </div>
                </div>
                
                <div class="customer-details">
                    ${customer.city ? `
                        <div class="detail-item">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>${customer.city}</span>
                        </div>
                    ` : ''}
                    ${customer.address ? `
                        <div class="detail-item">
                            <i class="fas fa-home"></i>
                            <span>${customer.address}</span>
                        </div>
                    ` : ''}
                    <div class="detail-item">
                        <i class="fas fa-calendar"></i>
                        <span>عضو از ${this.formatDate(customer.createdAt)}</span>
                    </div>
                </div>
                
                <div class="customer-actions">
                    <button class="btn btn-outline btn-sm" onclick="app.viewCustomerHistory(${customer.id})" title="مشاهده سوابق سفارشات">
                        <i class="fas fa-history"></i> سوابق
                    </button>
                    <button class="btn btn-secondary btn-sm" onclick="app.editCustomer(${customer.id})" title="ویرایش اطلاعات مشتری">
                        <i class="fas fa-edit"></i> ویرایش
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="app.deleteCustomer(${customer.id})" title="حذف مشتری">
                        <i class="fas fa-trash"></i> حذف
                    </button>
                </div>
            </div>
        `).join('');
    }

    showAddCustomerModal() {
        const content = `
            <div class="enhanced-modal-content">
                <div class="modal-header-section">
                    <h3><i class="fas fa-user-plus"></i> افزودن مشتری جدید</h3>
                    <p>اطلاعات مشتری جدید را وارد کنید</p>
                </div>
                <form id="customer-form" class="enhanced-form">
                    <div class="form-grid">
                        <div class="form-group">
                            <label for="new-customer-name">
                                <i class="fas fa-user"></i> نام مشتری *
                            </label>
                            <input type="text" id="new-customer-name" required placeholder="نام و نام خانوادگی">
                        </div>
                        <div class="form-group">
                            <label for="new-customer-phone">
                                <i class="fas fa-phone"></i> شماره تماس *
                            </label>
                            <input type="tel" id="new-customer-phone" required placeholder="09123456789">
                        </div>
                        <div class="form-group">
                            <label for="new-customer-city">
                                <i class="fas fa-map-marker-alt"></i> شهر
                            </label>
                            <input type="text" id="new-customer-city" placeholder="تهران، اصفهان، مشهد...">
                        </div>
                        <div class="form-group full-width">
                            <label for="new-customer-address">
                                <i class="fas fa-home"></i> آدرس کامل
                            </label>
                            <textarea id="new-customer-address" rows="3" placeholder="آدرس کامل مشتری شامل خیابان، پلاک، کدپستی..."></textarea>
                        </div>
                    </div>
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="app.closeModal()">
                            <i class="fas fa-times"></i> لغو
                        </button>
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-save"></i> ذخیره مشتری
                        </button>
                    </div>
                </form>
            </div>
        `;
        
        this.showModal('افزودن مشتری جدید', content);
        
        document.getElementById('customer-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // Validate required fields
            const name = document.getElementById('new-customer-name').value.trim();
            const phone = document.getElementById('new-customer-phone').value.trim();
            const city = document.getElementById('new-customer-city').value.trim();
            const address = document.getElementById('new-customer-address').value.trim();
            
            console.log('Adding customer with data:', { name, phone, city, address });
            
            if (!name || !phone) {
                this.showNotification('لطفاً نام و شماره تلفن مشتری را وارد کنید', 'error');
                return;
            }
            
            // Validate phone number format
            if (!/^09\d{9}$/.test(phone)) {
                this.showNotification('شماره تلفن باید با 09 شروع شود و 11 رقم باشد', 'error');
                return;
            }
            
            const customerData = {
                name: name,
                phone: phone,
                city: city || null,
                address: address || null
            };
            
            try {
                console.log('Adding customer:', customerData);
                const customerId = await dbManager.addCustomer(customerData);
                console.log('Customer added with ID:', customerId);
                this.showNotification('مشتری با موفقیت اضافه شد', 'success');
                this.closeModal();
                await this.loadCustomers();
            } catch (error) {
                console.error('Error adding customer:', error);
                if (error.message.includes('مشتری با این شماره تلفن قبلاً ثبت شده است')) {
                    this.showNotification('مشتری با این شماره تلفن قبلاً ثبت شده است', 'error');
                } else {
                    this.showNotification('خطا در اضافه کردن مشتری: ' + error.message, 'error');
                }
            }
        });
    }

    async editCustomer(customerId) {
        try {
            const customer = await dbManager.getCustomer(customerId);
            if (customer) {
                const content = `
                    <div class="enhanced-modal-content">
                        <div class="modal-header-section">
                            <h3><i class="fas fa-user-edit"></i> ویرایش مشتری</h3>
                            <p>اطلاعات مشتری "${customer.name}" را ویرایش کنید</p>
                        </div>
                        <form id="edit-customer-form" class="enhanced-form">
                            <div class="form-grid">
                                <div class="form-group">
                                    <label for="edit-customer-name">
                                        <i class="fas fa-user"></i> نام مشتری *
                                    </label>
                                    <input type="text" id="edit-customer-name" value="${customer.name}" required placeholder="نام و نام خانوادگی">
                                </div>
                                <div class="form-group">
                                    <label for="edit-customer-phone">
                                        <i class="fas fa-phone"></i> شماره تماس *
                                    </label>
                                    <input type="tel" id="edit-customer-phone" value="${customer.phone}" required placeholder="09123456789">
                                </div>
                                <div class="form-group">
                                    <label for="edit-customer-city">
                                        <i class="fas fa-map-marker-alt"></i> شهر
                                    </label>
                                    <input type="text" id="edit-customer-city" value="${customer.city || ''}" placeholder="تهران، اصفهان، مشهد...">
                                </div>
                                <div class="form-group full-width">
                                    <label for="edit-customer-address">
                                        <i class="fas fa-home"></i> آدرس کامل
                                    </label>
                                    <textarea id="edit-customer-address" rows="3" placeholder="آدرس کامل مشتری شامل خیابان، پلاک، کدپستی...">${customer.address || ''}</textarea>
                                </div>
                            </div>
                            <div class="form-actions">
                                <button type="button" class="btn btn-secondary" onclick="app.closeModal()">
                                    <i class="fas fa-times"></i> لغو
                                </button>
                                <button type="submit" class="btn btn-primary">
                                    <i class="fas fa-save"></i> به‌روزرسانی مشتری
                                </button>
                            </div>
                        </form>
                    </div>
                `;
                
                this.showModal('ویرایش مشتری', content);
                
                document.getElementById('edit-customer-form').addEventListener('submit', async (e) => {
                    e.preventDefault();
                    
                    // Validate required fields
                    const name = document.getElementById('edit-customer-name').value.trim();
                    const phone = document.getElementById('edit-customer-phone').value.trim();
                    const city = document.getElementById('edit-customer-city').value.trim();
                    const address = document.getElementById('edit-customer-address').value.trim();
                    
                    console.log('Editing customer with data:', { name, phone, city, address });
                    
                    if (!name || !phone) {
                        this.showNotification('لطفاً نام و شماره تلفن مشتری را وارد کنید', 'error');
                        return;
                    }
                    
                    // Validate phone number format
                    if (!/^09\d{9}$/.test(phone)) {
                        this.showNotification('شماره تلفن باید با 09 شروع شود و 11 رقم باشد', 'error');
                        return;
                    }
                    
                    const customerData = {
                        id: customerId,
                        name: name,
                        phone: phone,
                        city: city || null,
                        address: address || null
                    };
                    
                    try {
                        console.log('Updating customer:', customerData);
                        await dbManager.updateCustomer(customerData);
                        this.showNotification('مشتری با موفقیت به‌روزرسانی شد', 'success');
                        this.closeModal();
                        await this.loadCustomers();
                    } catch (error) {
                        console.error('Error updating customer:', error);
                        if (error.message.includes('مشتری با این شماره تلفن قبلاً ثبت شده است')) {
                            this.showNotification('مشتری دیگری با این شماره تلفن وجود دارد', 'error');
                        } else {
                            this.showNotification('خطا در به‌روزرسانی مشتری: ' + error.message, 'error');
                        }
                    }
                });
            }
        } catch (error) {
            console.error('Error loading customer for edit:', error);
            this.showNotification('خطا در بارگذاری مشتری', 'error');
        }
    }

    async deleteCustomer(customerId) {
        if (confirm('آیا مطمئن هستید که می‌خواهید این مشتری را حذف کنید؟ این کار سوابق سفارشات مشتری را حذف نمی‌کند.')) {
            try {
                await dbManager.deleteCustomer(customerId);
                this.showNotification('مشتری با موفقیت حذف شد', 'success');
                await this.loadCustomers();
            } catch (error) {
                console.error('Error deleting customer:', error);
                this.showNotification('خطا در حذف مشتری', 'error');
            }
        }
    }








    // Accordion functionality
    // Accordion functionality
    toggleAccordion(accordionId) {
        const accordionItem = document.querySelector(`#${accordionId}`).closest('.accordion-item');
        const isActive = accordionItem.classList.contains('active');

        // Close all accordions first
        document.querySelectorAll('.accordion-item').forEach(item => {
            item.classList.remove('active');
        });

        // Open the clicked accordion if it wasn't active
        if (!isActive) {
            accordionItem.classList.add('active');
        }

        console.log(`Accordion ${accordionId} toggled. Active: ${!isActive}`);
    }

    // Initialize accordion functionality
    initAccordion() {
        // Set first accordion as active by default
        const firstAccordion = document.querySelector('.accordion-item');
        if (firstAccordion) {
            firstAccordion.classList.add('active');
        }
        
        console.log('Accordion initialized');
    }

    // View order details function
    async viewOrderDetails(orderId) {
        try {
            const order = await dbManager.getOrder(orderId);
            if (!order) {
                this.showNotification('سفارش یافت نشد', 'error');
                return;
            }

            const content = `
                <div class="order-details-modal">
                    <div class="order-header">
                        <h3><i class="fas fa-shopping-cart"></i> جزئیات سفارش #${order.id}</h3>
                        <div class="order-status">
                            <span class="status-badge status-${order.status}">${this.getStatusLabel(order.status)}</span>
                        </div>
                    </div>
                    
                    <div class="order-info-grid">
                        <div class="info-section">
                            <h4><i class="fas fa-calendar"></i> اطلاعات سفارش</h4>
                            <div class="info-item">
                                <label>تاریخ سفارش:</label>
                                <span>${this.formatDate(order.orderDate)}</span>
                            </div>
                            <div class="info-item">
                                <label>تاریخ تحویل:</label>
                                <span>${this.formatDate(order.deliveryDate)}</span>
                            </div>
                            <div class="info-item">
                                <label>شماره سفارش:</label>
                                <span>${order.orderNumber}</span>
                            </div>
                        </div>
                        
                        <div class="info-section">
                            <h4><i class="fas fa-user"></i> اطلاعات مشتری</h4>
                            <div class="info-item">
                                <label>نام مشتری:</label>
                                <span>${order.customerName}</span>
                            </div>
                            <div class="info-item">
                                <label>شماره تماس:</label>
                                <span>${order.customerPhone}</span>
                            </div>
                            ${order.customerCity ? `
                                <div class="info-item">
                                    <label>شهر:</label>
                                    <span>${order.customerCity}</span>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                    
                    <div class="order-items-section">
                        <h4><i class="fas fa-list"></i> آیتم‌های سفارش</h4>
                        <div class="items-list">
                            ${order.items.map(item => `
                                <div class="item-card">
                                    <div class="item-info">
                                        <h5>${item.name}</h5>
                                        <p>اندازه: ${item.size}</p>
                                        <p>تعداد: ${item.quantity}</p>
                                    </div>
                                    <div class="item-price">
                                        ${item.price.toLocaleString()} تومان
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="order-summary">
                        <div class="total-amount">
                            <h4>مجموع سفارش: ${order.totalAmount.toLocaleString()} تومان</h4>
                        </div>
                        ${order.notes ? `
                            <div class="order-notes">
                                <h4><i class="fas fa-sticky-note"></i> توضیحات</h4>
                                <p>${order.notes}</p>
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
            
            this.showModal('جزئیات سفارش', content);
            
        } catch (error) {
            console.error('Error loading order details:', error);
            this.showNotification('خطا در بارگذاری جزئیات سفارش', 'error');
        }
    }

    // Test function for customer creation
    async testCustomerCreation() {
        try {
            console.log('Testing customer creation...');
            
            // First check database status
            const dbStatus = await dbManager.checkDatabaseStatus();
            console.log('Database status:', dbStatus);
            
            if (!dbStatus.hasCustomersStore) {
                this.showNotification('جدول مشتریان وجود ندارد. پایگاه داده را ریست کنید.', 'error');
                return;
            }
            
            // Create multiple test customers for search testing
            const testCustomers = [
                {
                    name: 'احمد محمدی',
                    phone: '09123456789',
                    city: 'تهران',
                    address: 'خیابان ولیعصر، پلاک 123'
                },
                {
                    name: 'فاطمه احمدی',
                    phone: '09123456790',
                    city: 'اصفهان',
                    address: 'خیابان چهارباغ، پلاک 456'
                },
                {
                    name: 'علی رضایی',
                    phone: '09123456791',
                    city: 'مشهد',
                    address: 'خیابان امام رضا، پلاک 789'
                }
            ];
            
            console.log('Creating test customers:', testCustomers);
            
            for (const customerData of testCustomers) {
                try {
                    const customerId = await dbManager.addCustomer(customerData);
                    console.log('Test customer created with ID:', customerId);
                } catch (error) {
                    if (error.message.includes('مشتری با این شماره تلفن قبلاً ثبت شده است')) {
                        console.log('Customer already exists, skipping:', customerData.name);
                    } else {
                        throw error;
                    }
                }
            }
            
            this.showNotification('مشتریان تست با موفقیت ایجاد شدند', 'success');
            await this.loadCustomers();
            
        } catch (error) {
            console.error('Test customer creation failed:', error);
            this.showNotification('خطا در ایجاد مشتریان تست: ' + error.message, 'error');
        }
    }

    // ===== CATALOG MANAGEMENT METHODS =====

    // Initialize catalog variables
    initCatalog() {
        this.currentDesigns = [];
        this.selectedDesigns = new Set();
        this.currentViewMode = 'grid-3'; // Default to 3-column grid
        this.currentGridDensity = 3; // Default density
    }

    // Set catalog grid density
    setCatalogGridDensity(density) {
        this.currentGridDensity = density;

        // Update grid view
        const gridView = document.getElementById('catalog-grid-view');
        if (gridView) {
            // Remove all density classes
            gridView.classList.remove('density-2', 'density-3', 'density-4', 'density-6', 'density-8');

            // Add new density class
            gridView.classList.add(`density-${density}`);

            // Update density buttons
            document.querySelectorAll('.density-btn').forEach(btn => {
                btn.classList.remove('active');
            });

            const activeBtn = document.querySelector(`.density-btn[onclick*="setCatalogGridDensity(${density})"]`);
            if (activeBtn) {
                activeBtn.classList.add('active');
            }

            console.log(`Catalog grid density changed to ${density} columns`);
        }
    }

    // Update catalog stats
    updateCatalogStats() {
        const totalElement = document.getElementById('catalog-total');
        const visibleElement = document.getElementById('catalog-visible');
        const selectedElement = document.getElementById('catalog-selected');

        if (totalElement) {
            totalElement.textContent = this.currentDesigns.length;
        }

        if (visibleElement) {
            const visibleDesigns = document.querySelectorAll('#catalog-grid-view .design-card:not([style*="display: none"])').length;
            visibleElement.textContent = visibleDesigns;
        }

        if (selectedElement) {
            selectedElement.textContent = this.selectedDesigns.size;
        }
    }

    // Show upload modal
    showUploadModal() {
        const modal = document.getElementById('upload-designs-modal');
        if (modal) {
            this.resetUploadModal();
            
            // Load families for the family select dropdown
            this.updateFamilySelect();
            
            modal.showModal();
            
            // Test: Check if elements exist
            const previewSection = document.getElementById('file-preview-section');
            const previewGrid = document.getElementById('file-preview-grid');
            console.log('Modal opened - previewSection:', previewSection);
            console.log('Modal opened - previewGrid:', previewGrid);
            
            // Automatically trigger file selection
            const fileInput = document.getElementById('file-input');
            if (fileInput) {
                fileInput.click();
            }

            // bind grid columns selector
            const colSelect = document.getElementById('grid-columns-select');
            if (colSelect) {
                colSelect.onchange = () => this.applyPreviewGridColumns();
            }
        }
    }

    // Close upload modal
    closeUploadModal() {
        const modal = document.getElementById('upload-designs-modal');
        if (modal) {
            // Clear selections when closing upload modal
            this.selectedDesigns.clear();
            this.updateSelectionInfo();
            
            modal.close();
        }
    }

    // Reset upload modal
    resetUploadModal() {
        // Reset file input
        const fileInput = document.getElementById('file-input');
        if (fileInput) fileInput.value = '';

        // Hide sections
        const batchSection = document.getElementById('batch-labeling-section');
        const previewSection = document.getElementById('uploaded-designs-preview');
        const filePreviewSection = document.getElementById('file-preview-section');
        const progressSection = document.getElementById('upload-progress');
        
        if (batchSection) batchSection.style.display = 'none';
        if (previewSection) previewSection.style.display = 'none';
        if (filePreviewSection) filePreviewSection.style.display = 'none';
        if (progressSection) progressSection.style.display = 'none';

        // Reset buttons - show apply button, hide finish button initially
        const applyBtn = document.getElementById('apply-labels-btn');
        const finishBtn = document.getElementById('finish-upload-btn');
        
        if (applyBtn) applyBtn.style.display = 'inline-block';
        if (finishBtn) finishBtn.style.display = 'none';

        // Clear selections
        this.selectedDesigns.clear();
        this.updateSelectionInfo();

        const colSelect = document.getElementById('grid-columns-select');
        if (colSelect) colSelect.value = '3';
        
        // Reset form fields
        const designTypeSelect = document.getElementById('design-type');
        if (designTypeSelect) designTypeSelect.value = '';
        
        const familyRadios = document.querySelectorAll('input[name="family-action"]');
        familyRadios.forEach(radio => radio.checked = false);
        
        const familySelect = document.getElementById('family-select');
        if (familySelect) familySelect.style.display = 'none';
        
        // Clear tag selections
        const tagItems = document.querySelectorAll('#tag-selector .tag-item');
        tagItems.forEach(tag => tag.classList.remove('selected'));
    }

    // Show edit modal
    showEditModal() {
        const modal = document.getElementById('edit-designs-modal');
        if (modal) {
            // Clear selections when opening edit modal
            this.selectedDesigns.clear();
            this.updateSelectionInfo();
            
            this.loadEditModal();
            modal.showModal();
        }
    }

    // Close edit modal
    closeEditModal() {
        const modal = document.getElementById('edit-designs-modal');
        if (modal) {
            // Clear selections when closing edit modal
            this.selectedDesigns.clear();
            this.updateSelectionInfo();
            
            modal.close();
        }
    }

    // Load edit modal with existing designs
    async loadEditModal() {
        try {
            const designs = await dbManager.getAllDesignsWithFiles();
            this.renderEditDesigns(designs);
            await this.updateEditFamilySelect();
        } catch (error) {
            console.error('خطا در بارگذاری طرح‌ها برای ویرایش:', error);
            this.showNotification('خطا در بارگذاری طرح‌ها', 'error');
        }
    }

    // Render designs in edit modal
    renderEditDesigns(designs) {
        const container = document.getElementById('edit-designs-grid');
        if (!container) return;

        container.innerHTML = designs.map(design => this.createEditDesignCard(design)).join('');
    }

    // Create design card for edit modal
    createEditDesignCard(design) {
        const isSelected = this.selectedDesigns.has(design.id);
        const statusClass = this.getStatusClass(design.status);
        
        return `
            <div class="edit-design-card ${isSelected ? 'selected' : ''}" data-design-id="${design.id}">
                <div class="edit-design-checkbox">
                    <input type="checkbox" ${isSelected ? 'checked' : ''} 
                           onchange="app.toggleDesignSelection(${design.id})">
                </div>
                <div class="edit-design-preview">
                    <img src="${design.file?.preview_png || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzY2NiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIFByZXZpZXc8L3RleHQ+PC9zdmc+'}" 
                         alt="Preview" class="preview-image">
                </div>
                <div class="edit-design-info">
                    <div class="edit-design-name">${design.file?.original_name || 'نامشخص'}</div>
                    <div class="edit-design-code">${design.code || 'بدون کد'}</div>
                    <div class="edit-design-type">${design.type || 'نامشخص'}</div>
                    <div class="edit-design-tags">
                        ${(design.tags || []).map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>
                    <div class="design-status ${statusClass}">${this.getStatusText(design.status)}</div>
                </div>
            </div>
        `;
    }

    // Handle file selection (preview before upload)
    handleFileSelection(files) {
        if (!files || files.length === 0) return;
        
        const svgFiles = Array.from(files).filter(file => 
            file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')
        );
        
        if (svgFiles.length === 0) {
            this.showNotification('لطفاً فقط فایل‌های SVG انتخاب کنید', 'error');
            return;
        }

        // Show file preview immediately
        this.showFilePreview(svgFiles);
    }

    // Show file preview before upload
    showFilePreview(files) {
        const previewSection = document.getElementById('file-preview-section');
        const previewGrid = document.getElementById('file-preview-grid');
        
        if (previewSection && previewGrid) {
            previewSection.style.display = 'block';
            previewGrid.innerHTML = files.map((file, index) => this.createFilePreviewItem(file, index)).join('');
            this.applyPreviewGridColumns();
            
            // Show batch labeling section
            this.showBatchLabelingSection();
        }
    }

    // Create file preview item
    createFilePreviewItem(file, index) {
        const fileSize = (file.size / 1024).toFixed(1) + ' KB';
        
        return `
            <div class="file-preview-item" data-file-index="${index}" data-file-name="${file.name}" onclick="app.toggleFileSelection(${index}, event)">
                <div class="file-preview-checkbox">
                    <input type="checkbox" id="file-checkbox-${index}" onchange="app.toggleFileSelection(${index}, event)">
                    <label for="file-checkbox-${index}"></label>
                </div>
                <div class="file-preview-image">
                    <img src="${URL.createObjectURL(file)}" alt="${file.name}" onload="if(window.URL && window.URL.revokeObjectURL) window.URL.revokeObjectURL(this.src)">
                </div>
                <div class="file-preview-info">
                    <div class="file-preview-name">${file.name}</div>
                    <div class="file-preview-size">${fileSize}</div>
                    <div class="file-preview-status">آماده بارگذاری</div>
                </div>
            </div>
        `;
    }


    // Toggle file selection
    toggleFileSelection(index, event) {
        if (event) {
            event.stopPropagation();
        }
        
        const checkbox = document.getElementById(`file-checkbox-${index}`);
        const item = document.querySelector(`[data-file-index="${index}"]`);
        
        if (checkbox && item) {
            // If called from checkbox change event, use checkbox state
            // If called from card click, toggle checkbox state
            if (event && event.type === 'change') {
                // Called from checkbox change
                if (checkbox.checked) {
                    this.selectedDesigns.add(index);
                    item.classList.add('selected');
                } else {
                    this.selectedDesigns.delete(index);
                    item.classList.remove('selected');
                }
            } else {
                // Called from card click
                checkbox.checked = !checkbox.checked;
                
                if (checkbox.checked) {
                    this.selectedDesigns.add(index);
                    item.classList.add('selected');
                } else {
                    this.selectedDesigns.delete(index);
                    item.classList.remove('selected');
                }
            }
            
            this.updatePreviewSelectionInfo();
        }
    }

    // Update preview selection info
    updatePreviewSelectionInfo() {
        const countElement = document.getElementById('selected-count');
        if (countElement) {
            countElement.textContent = `${this.selectedDesigns.size} مورد انتخاب شده`;
        }
    }

    // Select all preview files
    selectAllPreviewFiles() {
        const previewGrid = document.getElementById('file-preview-grid');
        if (!previewGrid) return;

        const items = previewGrid.querySelectorAll('.file-preview-item');
        items.forEach((item, index) => {
            const checkbox = document.getElementById(`file-checkbox-${index}`);
            if (checkbox) {
                checkbox.checked = true;
                item.classList.add('selected');
                this.selectedDesigns.add(index);
            }
        });
        
        this.updatePreviewSelectionInfo();
    }

    // Deselect all preview files
    deselectAllPreviewFiles() {
        const previewGrid = document.getElementById('file-preview-grid');
        if (!previewGrid) return;

        const items = previewGrid.querySelectorAll('.file-preview-item');
        items.forEach((item, index) => {
            const checkbox = document.getElementById(`file-checkbox-${index}`);
            if (checkbox) {
                checkbox.checked = false;
                item.classList.remove('selected');
                this.selectedDesigns.delete(index);
            }
        });
        
        this.updatePreviewSelectionInfo();
    }

    // Process selected files for upload
    async processSelectedFiles() {
        const selectedIndices = Array.from(this.selectedDesigns);
        if (selectedIndices.length === 0) {
            this.showNotification('لطفاً حداقل یک فایل انتخاب کنید', 'warning');
            return;
        }

        // Get form data
        const tags = Array.from(document.querySelectorAll('#tag-selector .tag-item.selected')).map(tag => tag.dataset.tag);
        const designType = document.getElementById('design-type').value;
        const familyAction = document.querySelector('input[name="family-action"]:checked')?.value;

        if (!designType) {
            this.showNotification('لطفاً نوع طرح را انتخاب کنید', 'error');
            return;
        }

        // Get selected files
        const fileInput = document.getElementById('file-input');
        if (!fileInput || !fileInput.files) return;

        const allFiles = Array.from(fileInput.files);
        const selectedFiles = selectedIndices.map(index => allFiles[index]);

        this.showUploadProgress();
        
        try {
            const uploadedFiles = [];
            
            for (let i = 0; i < selectedFiles.length; i++) {
                const file = selectedFiles[i];
                const progress = ((i + 1) / selectedFiles.length) * 100;
                this.updateUploadProgress(progress, `در حال پردازش ${file.name}...`);
                
                const result = await this.processSVGFile(file);
                if (result) {
                    uploadedFiles.push(result);
                }
            }
            
            // Apply labels and generate codes
            await this.applyLabelsToFiles(uploadedFiles, tags, designType, familyAction);
            
            this.hideUploadProgress();
            this.showNotification(`${uploadedFiles.length} فایل با موفقیت بارگذاری شد`, 'success');
            
            // Update UI with status colors
            this.updateFileStatusColors(selectedIndices, designType, familyAction);
            
            // Show finish button
            const finishBtn = document.getElementById('finish-upload-btn');
            if (finishBtn) {
                finishBtn.style.display = 'inline-block';
            }
            
        } catch (error) {
            console.error('خطا در بارگذاری فایل‌ها:', error);
            this.hideUploadProgress();
            this.showNotification('خطا در بارگذاری فایل‌ها', 'error');
        }
    }

    // Process selected files for upload
    async processSelectedFiles() {
        if (this.selectedDesigns.size === 0) {
            this.showNotification('لطفاً حداقل یک فایل انتخاب کنید', 'error');
            return;
        }

        const tags = Array.from(document.querySelectorAll('#tag-selector .tag-item.selected')).map(tag => tag.dataset.tag);
        const designType = document.getElementById('design-type').value;
        const familyAction = document.querySelector('input[name="family-action"]:checked')?.value;

        if (!designType) {
            this.showNotification('لطفاً نوع طرح را انتخاب کنید', 'error');
            return;
        }

        try {
            // Show progress
            const progressSection = document.getElementById('upload-progress');
            if (progressSection) {
                progressSection.style.display = 'block';
            }

            let newFamilyId = null;
            
            // Handle family creation/assignment
            if (familyAction === 'new' && designType === 'گل') {
                const familyData = {
                    name: `خانواده ${designType} ${new Date().toLocaleDateString('fa-IR')}`,
                    created_at: new Date().toISOString()
                };
                newFamilyId = await dbManager.addFamily(familyData);
            } else if (familyAction === 'existing') {
                const familySelect = document.getElementById('family-select');
                newFamilyId = familySelect ? parseInt(familySelect.value) : null;
            }

            // Process each selected file
            const fileInput = document.getElementById('file-input');
            const files = Array.from(fileInput.files);
            
            for (const index of this.selectedDesigns) {
                const file = files[index];
                if (file) {
                    await this.uploadSingleFile(file, {
                        tags,
                        type: designType,
                        family_id: newFamilyId
                    });
                }
            }

            // Hide progress
            if (progressSection) {
                progressSection.style.display = 'none';
            }

            // Show finish button
            const finishBtn = document.getElementById('finish-upload-btn');
            if (finishBtn) {
                finishBtn.style.display = 'inline-block';
            }

            this.showNotification('فایل‌ها با موفقیت پردازش شدند', 'success');
            
        } catch (error) {
            console.error('خطا در پردازش فایل‌ها:', error);
            this.showNotification('خطا در پردازش فایل‌ها', 'error');
        }
    }

    // Upload single file
    async uploadSingleFile(file, metadata = {}) {
        try {
            // Check if file already exists
            const existingFiles = await dbManager.getAllFiles();
            const existingFile = existingFiles.find(f => f.original_name === file.name);
            
            let fileId;
            let designId;
            
            if (existingFile) {
                console.log(`فایل ${file.name} قبلاً بارگذاری شده است`);
                fileId = existingFile.id;
                
                // Check if design record exists for this file
                const existingDesigns = await dbManager.getAllDesigns();
                const existingDesign = existingDesigns.find(d => d.file_id === fileId);
                
                if (existingDesign) {
                    console.log(`طرح برای فایل ${file.name} قبلاً وجود دارد`);
                    return { fileId, designId: existingDesign.id };
                } else {
                    // Create design record for existing file
                    const designData = {
                        file_id: fileId,
                        type: metadata.type || '',
                        tags: metadata.tags || [],
                        family_id: metadata.family_id || null,
                        status: 'new',
                        created_at: new Date().toISOString()
                    };
                    
                    designId = await dbManager.addDesign(designData);
                    console.log(`رکورد طرح برای فایل موجود ${file.name} ایجاد شد`);
                }
            } else {
                // Read file content
                const fileContent = await this.readFileAsText(file);
                
                // Create file record
                const fileData = {
                    original_name: file.name,
                    file_content: fileContent,
                    file_size: file.size,
                    mime_type: file.type,
                    created_at: new Date().toISOString()
                };

                fileId = await dbManager.addFile(fileData);

                // Create design record
                const designData = {
                    file_id: fileId,
                    type: metadata.type || '',
                    tags: metadata.tags || [],
                    family_id: metadata.family_id || null,
                    status: 'new',
                    created_at: new Date().toISOString()
                };

                designId = await dbManager.addDesign(designData);
                console.log(`فایل ${file.name} با موفقیت بارگذاری شد`);
            }

            return { fileId, designId };

        } catch (error) {
            console.error(`خطا در بارگذاری فایل ${file.name}:`, error);
            throw error;
        }
    }

    // Read file as text
    readFileAsText(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(e);
            reader.readAsText(file);
        });
    }

    // Add new tag to the tag selector
    addNewTag(tagName) {
        const tagSelector = document.getElementById('tag-selector');
        if (!tagSelector) return;

        // Check if tag already exists
        const existingTags = Array.from(tagSelector.querySelectorAll('.tag-item'));
        const tagExists = existingTags.some(tag => tag.dataset.tag === tagName);
        
        if (tagExists) {
            this.showNotification('این برچسب قبلاً وجود دارد', 'warning');
            return;
        }

        // Create new tag element
        const newTagElement = document.createElement('div');
        newTagElement.className = 'tag-item';
        newTagElement.dataset.tag = tagName;
        newTagElement.textContent = tagName;
        newTagElement.addEventListener('click', () => {
            newTagElement.classList.toggle('selected');
        });

        // Add to tag selector
        tagSelector.appendChild(newTagElement);
        this.showNotification(`برچسب "${tagName}" اضافه شد`, 'success');
    }

    // Fix existing files without design records
    async fixExistingFiles() {
        try {
            console.log('Checking for files without design records...');
            
            const allFiles = await dbManager.getAllFiles();
            const allDesigns = await dbManager.getAllDesigns();
            
            console.log('Total files:', allFiles.length);
            console.log('Total designs:', allDesigns.length);
            
            const filesWithoutDesigns = allFiles.filter(file => 
                !allDesigns.some(design => design.file_id === file.id)
            );
            
            console.log('Files without design records:', filesWithoutDesigns.length);
            
            if (filesWithoutDesigns.length > 0) {
                for (const file of filesWithoutDesigns) {
                    const designData = {
                        file_id: file.id,
                        type: '',
                        tags: [],
                        family_id: null,
                        status: 'new',
                        created_at: new Date().toISOString()
                    };
                    
                    await dbManager.addDesign(designData);
                    console.log(`Design record created for file: ${file.original_name}`);
                }
                
                this.showNotification(`${filesWithoutDesigns.length} رکورد طرح برای فایل‌های موجود ایجاد شد`, 'success');
                
                // Reload catalog
                await this.loadCatalog();
            } else {
                this.showNotification('همه فایل‌ها دارای رکورد طرح هستند', 'info');
            }
            
        } catch (error) {
            console.error('خطا در بررسی فایل‌های موجود:', error);
            this.showNotification('خطا در بررسی فایل‌های موجود', 'error');
        }
    }

    // Finish upload process - copy files and close modal
    async finishUploadProcess() {
        try {
            // Copy files to project folder with code names
            await this.copyFilesToProjectFolder();
            
            // Close modal
            this.closeUploadModal();
            
            // Refresh catalog
            await this.loadCatalog();
            
            this.showNotification('فرآیند بارگذاری با موفقیت تکمیل شد', 'success');
            
        } catch (error) {
            console.error('خطا در تکمیل فرآیند بارگذاری:', error);
            this.showNotification('خطا در تکمیل فرآیند بارگذاری', 'error');
        }
    }

    // Copy files to project folder with code names
    async copyFilesToProjectFolder() {
        try {
            // Get all uploaded designs with their codes
            const designs = await dbManager.getAllDesignsWithFiles();
            const uploadedDesigns = designs.filter(design => design.status === 'labeled' || design.status === 'registered');
            
            if (uploadedDesigns.length === 0) {
                this.showNotification('هیچ فایلی برای کپی وجود ندارد', 'info');
                return;
            }
            
            // Create a zip file with all designs
            const JSZip = window.JSZip;
            if (!JSZip) {
                // Fallback: download files individually
                for (const design of uploadedDesigns) {
                    if (design.code && design.file_content) {
                        await this.downloadDesignFile(design);
                    }
                }
                return;
            }
            
            const zip = new JSZip();
            
            for (const design of uploadedDesigns) {
                if (design.code && design.file_content) {
                    // Create filename with code
                    const filename = `${design.code}.svg`;
                    
                    // Convert base64 to blob
                    const base64Data = design.file_content.split(',')[1];
                    const binaryData = atob(base64Data);
                    const bytes = new Uint8Array(binaryData.length);
                    for (let i = 0; i < binaryData.length; i++) {
                        bytes[i] = binaryData.charCodeAt(i);
                    }
                    
                    // Add to zip
                    zip.file(filename, bytes);
                    
                    // Update design status to registered
                    await dbManager.updateDesign({
                        ...design,
                        status: 'registered',
                        updated_at: new Date().toISOString()
                    });
                }
            }
            
            // Generate and download zip file
            const zipBlob = await zip.generateAsync({type: 'blob'});
            const url = URL.createObjectURL(zipBlob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `designs_${new Date().toISOString().split('T')[0]}.zip`;
            link.style.display = 'none';
            
            // Trigger download
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            // Clean up
            URL.revokeObjectURL(url);
            
            this.showNotification(`${uploadedDesigns.length} فایل در قالب ZIP دانلود شد`, 'success');
            
        } catch (error) {
            console.error('خطا در کپی فایل‌ها:', error);
            throw error;
        }
    }

    // Download individual design file
    async downloadDesignFile(design) {
        if (design.code && design.file_content) {
            // Create filename with code
            const filename = `${design.code}.svg`;
            
            // Convert base64 to blob
            const base64Data = design.file_content.split(',')[1];
            const binaryData = atob(base64Data);
            const bytes = new Uint8Array(binaryData.length);
            for (let i = 0; i < binaryData.length; i++) {
                bytes[i] = binaryData.charCodeAt(i);
            }
            const blob = new Blob([bytes], { type: 'image/svg+xml' });
            
            // Create download link
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            link.style.display = 'none';
            
            // Trigger download
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            // Clean up
            URL.revokeObjectURL(url);
        }
    }

    // Apply labels to files
    async applyLabelsToFiles(uploadedFiles, tags, designType, familyAction) {
        let newFamilyId = null;
        
        // Handle family creation/assignment
        if (familyAction === 'new' && designType === 'گل') {
            const familyData = {
                name: `خانواده ${designType} ${new Date().toLocaleDateString('fa-IR')}`,
                created_at: new Date().toISOString()
            };
            newFamilyId = await dbManager.addFamily(familyData);
        } else if (familyAction === 'existing') {
            const familySelect = document.getElementById('family-select');
            newFamilyId = familySelect ? parseInt(familySelect.value) : null;
        }

        // Update designs with labels and generate codes
        for (const file of uploadedFiles) {
            const code = await this.generateDesignCode(designType);
            
            // Get the existing design by designId
            const existingDesign = await dbManager.getDesign(file.designId);
            
            if (existingDesign) {
                const updatedDesign = {
                    ...existingDesign,
                    tags: tags,
                    type: designType,
                    family_id: newFamilyId,
                    code: code,
                    status: newFamilyId ? 'family-linked' : 'registered',
                    updated_at: new Date().toISOString()
                };
                
                await dbManager.updateDesign(updatedDesign);
                
                // Update file with code name
                const existingFile = await dbManager.getFile(file.fileId);
                if (existingFile) {
                    const updatedFile = {
                        ...existingFile,
                        code_name: code,
                        updated_at: new Date().toISOString()
                    };
                    await dbManager.updateFile(updatedFile);
                }
            }
        }
    }

    // Update file status colors
    updateFileStatusColors(selectedIndices, designType, familyAction) {
        selectedIndices.forEach(index => {
            const item = document.querySelector(`[data-file-index="${index}"]`);
            if (item) {
                item.classList.remove('selected');
                if (familyAction === 'new' || familyAction === 'existing') {
                    item.classList.add('family-linked');
                } else {
                    item.classList.add('registered');
                }
            }
        });
    }

    // Show uploaded designs preview
    showUploadedDesignsPreview(uploadedFiles) {
        const previewSection = document.getElementById('uploaded-designs-preview');
        const previewGrid = document.getElementById('uploaded-designs-grid');
        
        if (previewSection && previewGrid) {
            previewSection.style.display = 'block';
            previewGrid.innerHTML = uploadedFiles.map(file => this.createUploadedDesignItem(file)).join('');
        }
    }

    // Create uploaded design item
    createUploadedDesignItem(file) {
        return `
            <div class="uploaded-design-item" data-file-id="${file.fileId}">
                <div class="uploaded-design-preview">
                    <img src="${file.previewPng || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzY2NiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIFByZXZpZXc8L3RleHQ+PC9zdmc+'}" 
                         alt="Preview">
                </div>
                <div class="uploaded-design-info">
                    <div class="uploaded-design-name">${file.fileName}</div>
                    <div class="uploaded-design-code">بدون کد</div>
                    <div class="uploaded-design-status new">جدید</div>
                </div>
            </div>
        `;
    }

    // Process individual SVG file
    async processSVGFile(file) {
        try {
            const hash = await this.calculateFileHash(file);
            const existingFile = await dbManager.getFileByHash(hash);
            if (existingFile) {
                console.log(`فایل ${file.name} قبلاً بارگذاری شده است`);
                return null;
            }
            
            const previewPng = await this.generateSVGPreview(file);
            
            const fileData = {
                original_name: file.name,
                hash: hash,
                file_content: await this.fileToBase64(file),
                preview_png: previewPng,
                uploaded_at: new Date().toISOString()
            };
            
            const fileId = await dbManager.addFile(fileData);
            
            const designData = {
                file_id: fileId,
                status: 'new',
                created_at: new Date().toISOString()
            };
            
            const designId = await dbManager.addDesign(designData);
            
            return { fileId, designId, fileName: file.name, previewPng: previewPng };
            
        } catch (error) {
            console.error(`خطا در پردازش فایل ${file.name}:`, error);
            return null;
        }
    }

    // Calculate file hash for deduplication
    async calculateFileHash(file) {
        const buffer = await file.arrayBuffer();
        const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    // Generate PNG preview from SVG
    async generateSVGPreview(file) {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            
            canvas.width = 200;
            canvas.height = 200;
            
            img.onload = () => {
                ctx.drawImage(img, 0, 0, 200, 200);
                resolve(canvas.toDataURL('image/png'));
            };
            
            img.onerror = () => {
                // Fallback: create a simple placeholder
                ctx.fillStyle = '#f0f0f0';
                ctx.fillRect(0, 0, 200, 200);
                ctx.fillStyle = '#666';
                ctx.font = '14px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('SVG Preview', 100, 100);
                resolve(canvas.toDataURL('image/png'));
            };
            
            const reader = new FileReader();
            reader.onload = (e) => {
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    // Convert file to base64
    fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    // Upload progress management
    showUploadProgress() {
        const progressContainer = document.getElementById('upload-progress');
        if (progressContainer) {
            progressContainer.style.display = 'block';
        }
    }

    hideUploadProgress() {
        const progressContainer = document.getElementById('upload-progress');
        if (progressContainer) {
            progressContainer.style.display = 'none';
        }
    }

    updateUploadProgress(percent, text) {
        const progressFill = document.querySelector('.progress-fill');
        const progressText = document.querySelector('.progress-text');
        
        if (progressFill) {
            progressFill.style.width = `${percent}%`;
        }
        if (progressText) {
            progressText.textContent = text;
        }
    }

    // Show batch labeling section
    showBatchLabelingSection() {
        const batchSection = document.getElementById('batch-labeling-section');
        if (batchSection) {
            batchSection.style.display = 'block';
        }
        
        // Load families for the family select dropdown
        this.updateFamilySelect();
        
        // Show apply button when batch section is shown
        const applyBtn = document.getElementById('apply-labels-btn');
        if (applyBtn) {
            applyBtn.style.display = 'inline-block';
        }
        
        // Bind select/deselect buttons
        const selectAllBtn = document.getElementById('select-all-btn');
        const deselectAllBtn = document.getElementById('deselect-all-btn');
        
        if (selectAllBtn) {
            selectAllBtn.onclick = () => this.selectAllPreviewFiles();
        }
        if (deselectAllBtn) {
            deselectAllBtn.onclick = () => this.deselectAllPreviewFiles();
        }
        
        // Bind tag functionality
        this.bindTagFunctionality();
        
        // Bind family action change handler
        const familyActionRadios = document.querySelectorAll('input[name="family-action"]');
        familyActionRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.handleFamilyActionChange(e.target.value);
            });
        });
        
        // Bind design type change handler
        const designTypeSelect = document.getElementById('design-type');
        if (designTypeSelect) {
            designTypeSelect.addEventListener('change', (e) => {
                this.handleDesignTypeChange(e.target.value);
            });
        }
    }
    
    // Bind tag selection and creation functionality
    bindTagFunctionality() {
        // Bind tag selection
        const tagItems = document.querySelectorAll('.tag-item');
        tagItems.forEach(tag => {
            tag.onclick = () => this.toggleTagSelection(tag);
        });
        
        // Bind add new tag
        const addTagBtn = document.getElementById('add-tag-btn');
        const newTagInput = document.getElementById('new-tag-input');
        
        if (addTagBtn) {
            addTagBtn.onclick = () => this.addNewTag();
        }
        
        if (newTagInput) {
            newTagInput.onkeypress = (e) => {
                if (e.key === 'Enter') {
                    this.addNewTag();
                }
            };
        }
    }
    
    // Toggle tag selection
    toggleTagSelection(tagElement) {
        tagElement.classList.toggle('selected');
    }
    
    // Add new tag
    addNewTag() {
        const newTagInput = document.getElementById('new-tag-input');
        const tagSelector = document.getElementById('tag-selector');
        
        if (!newTagInput || !tagSelector) return;
        
        const tagName = newTagInput.value.trim();
        if (!tagName) {
            this.showNotification('لطفاً نام برچسب را وارد کنید', 'warning');
            return;
        }
        
        // Check if tag already exists
        const existingTags = Array.from(tagSelector.querySelectorAll('.tag-item')).map(tag => tag.dataset.tag);
        if (existingTags.includes(tagName)) {
            this.showNotification('این برچسب قبلاً وجود دارد', 'warning');
            return;
        }
        
        // Create new tag element
        const newTagElement = document.createElement('div');
        newTagElement.className = 'tag-item';
        newTagElement.dataset.tag = tagName;
        newTagElement.textContent = tagName;
        newTagElement.onclick = () => this.toggleTagSelection(newTagElement);
        
        // Add to tag selector
        tagSelector.appendChild(newTagElement);
        
        // Clear input
        newTagInput.value = '';
        
        this.showNotification(`برچسب "${tagName}" اضافه شد`, 'success');
    }

    hideBatchLabelingSection() {
        const batchSection = document.getElementById('batch-labeling-section');
        if (batchSection) {
            batchSection.style.display = 'none';
        }
    }

    cancelBatchLabeling() {
        this.selectedDesigns.clear();
        this.updateSelectionInfo();
        this.hideBatchLabelingSection();
        this.renderDesigns(this.currentDesigns);
    }

    // Selection management
    selectAllDesigns() {
        this.currentDesigns.forEach(design => {
            this.selectedDesigns.add(design.id);
        });
        this.updateSelectionInfo();
        this.renderDesigns(this.currentDesigns);
        
        // Also update edit modal if it's open
        const editModal = document.getElementById('edit-designs-modal');
        if (editModal && editModal.open) {
            this.renderEditDesigns(this.currentDesigns);
        }
    }

    deselectAllDesigns() {
        this.selectedDesigns.clear();
        this.updateSelectionInfo();
        this.renderDesigns(this.currentDesigns);
        
        // Also update edit modal if it's open
        const editModal = document.getElementById('edit-designs-modal');
        if (editModal && editModal.open) {
            this.renderEditDesigns(this.currentDesigns);
        }
    }

    updateSelectionInfo() {
        const selectedCount = document.getElementById('selected-count');
        if (selectedCount) {
            selectedCount.textContent = `${this.selectedDesigns.size} مورد انتخاب شده`;
        }
        
        const editSelectedCount = document.getElementById('edit-selected-count');
        if (editSelectedCount) {
            editSelectedCount.textContent = `${this.selectedDesigns.size} مورد انتخاب شده`;
        }
    }

    updateDesignSelection(designId) {
        if (this.selectedDesigns.has(designId)) {
            this.selectedDesigns.delete(designId);
        } else {
            this.selectedDesigns.add(designId);
        }
        this.updateSelectionInfo();
    }

    toggleDesignSelection(designId) {
        this.updateDesignSelection(designId);
        this.renderDesigns(this.currentDesigns);
        
        // Also update edit modal if it's open
        const editModal = document.getElementById('edit-designs-modal');
        if (editModal && editModal.open) {
            this.renderEditDesigns(this.currentDesigns);
        }
    }

    // Handle design type change
    handleDesignTypeChange(type) {
        const familySection = document.getElementById('family-section');
        const familySelect = document.getElementById('family-select');
        const newFamilyRadio = document.getElementById('new-family');
        const existingFamilyRadio = document.getElementById('existing-family');
        const assignFamilyRadio = document.getElementById('assign-family');
        const noFamilyRadio = document.getElementById('no-family');

        if (type === 'گل') {
            // For flowers, automatically create new family
            if (newFamilyRadio) {
                newFamilyRadio.checked = true;
                newFamilyRadio.style.display = 'none';
            }
            if (existingFamilyRadio) existingFamilyRadio.style.display = 'none';
            if (assignFamilyRadio) assignFamilyRadio.style.display = 'none';
            if (noFamilyRadio) noFamilyRadio.style.display = 'none';
            if (familySelect) familySelect.style.display = 'none';
        } else {
            // For other types, show "assign to family" option
            if (newFamilyRadio) newFamilyRadio.style.display = 'none';
            if (existingFamilyRadio) existingFamilyRadio.style.display = 'none';
            if (assignFamilyRadio) assignFamilyRadio.style.display = 'block';
            if (noFamilyRadio) noFamilyRadio.style.display = 'block';
            if (familySelect) familySelect.style.display = 'none';
        }
    }

    // Handle family action change
    handleFamilyActionChange(action) {
        const familySelect = document.getElementById('family-select');
        const noFamiliesMessage = document.getElementById('no-families-message');
        
        if (familySelect) {
            if (action === 'existing') {
                familySelect.style.display = 'block';
                this.updateFamilySelect();
            } else if (action === 'assign') {
                // Show family selection modal
                this.showFamilySelectionModal();
            } else {
                familySelect.style.display = 'none';
                // Hide no families message when not selecting existing family
                if (noFamiliesMessage) {
                    noFamiliesMessage.style.display = 'none';
                }
            }
        }
    }

    // Show family selection modal
    async showFamilySelectionModal() {
        const modal = document.getElementById('family-selection-modal');
        if (modal) {
            await this.loadFamilySelectionData();
            modal.showModal();
        }
    }

    // Close family selection modal
    closeFamilySelectionModal() {
        const modal = document.getElementById('family-selection-modal');
        if (modal) {
            modal.close();
            this.selectedFamilyId = null;
        }
    }

    // Load family selection data
    async loadFamilySelectionData() {
        try {
            const families = await dbManager.getAllFamilies();
            const designs = await dbManager.getAllDesignsWithFiles();
            
            // Group designs by family
            const familyDesigns = {};
            designs.forEach(design => {
                if (design.family_id) {
                    if (!familyDesigns[design.family_id]) {
                        familyDesigns[design.family_id] = [];
                    }
                    familyDesigns[design.family_id].push(design);
                }
            });
            
            this.renderFamilySelectionGrid(families, familyDesigns);
        } catch (error) {
            console.error('خطا در بارگذاری خانواده‌ها:', error);
            this.showNotification('خطا در بارگذاری خانواده‌ها', 'error');
        }
    }

    // Render family selection grid
    renderFamilySelectionGrid(families, familyDesigns) {
        const grid = document.getElementById('family-selection-grid');
        if (!grid) return;
        
        grid.innerHTML = families.map(family => {
            const designs = familyDesigns[family.id] || [];
            const representativeDesign = designs.find(d => d.file?.preview_png) || designs[0];
            
            return `
                <div class="family-card" data-family-id="${family.id}" onclick="app.selectFamily(${family.id})">
                    <div class="family-card-preview">
                        ${representativeDesign ? 
                            `<img src="${representativeDesign.file?.preview_png || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzY2NiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIFByZXZpZXc8L3RleHQ+PC9zdmc+'}" alt="Family Preview">` :
                            `<i class="fas fa-users" style="font-size: 2rem; color: #ccc;"></i>`
                        }
                    </div>
                    <div class="family-card-info">
                        <div class="family-card-name">${family.name}</div>
                        <div class="family-card-count">${designs.length} طرح</div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Select family
    selectFamily(familyId) {
        // Remove previous selection
        document.querySelectorAll('.family-card').forEach(card => {
            card.classList.remove('selected');
        });
        
        // Add selection to clicked card
        const selectedCard = document.querySelector(`[data-family-id="${familyId}"]`);
        if (selectedCard) {
            selectedCard.classList.add('selected');
        }
        
        this.selectedFamilyId = familyId;
        
        // Enable select button
        const selectBtn = document.getElementById('select-family-btn');
        if (selectBtn) {
            selectBtn.disabled = false;
        }
    }

    // Confirm family selection
    confirmFamilySelection() {
        if (this.selectedFamilyId) {
            // Set the selected family in the family select dropdown
            const familySelect = document.getElementById('family-select');
            if (familySelect) {
                familySelect.value = this.selectedFamilyId;
                familySelect.style.display = 'block';
            }
            
            // Check the existing family radio button
            const existingFamilyRadio = document.getElementById('existing-family');
            if (existingFamilyRadio) {
                existingFamilyRadio.checked = true;
            }
            
            // Close the modal
            this.closeFamilySelectionModal();
            
            this.showNotification('خانواده انتخاب شد', 'success');
        }
    }

    // Update family select dropdown
    async updateFamilySelect() {
        const familySelect = document.getElementById('family-select');
        const noFamiliesMessage = document.getElementById('no-families-message');
        
        if (!familySelect) {
            console.warn('family-select element not found');
            return;
        }

        try {
            const families = await dbManager.getAllFamilies();
            console.log('Loaded families for upload modal:', families);
            
            familySelect.innerHTML = '<option value="">انتخاب خانواده...</option>';
            
            if (families.length === 0) {
                // Show no families message
                if (noFamiliesMessage) {
                    noFamiliesMessage.style.display = 'block';
                }
                
                const noFamilyOption = document.createElement('option');
                noFamilyOption.value = '';
                noFamilyOption.textContent = 'هیچ خانواده‌ای یافت نشد';
                noFamilyOption.disabled = true;
                familySelect.appendChild(noFamilyOption);
            } else {
                // Hide no families message
                if (noFamiliesMessage) {
                    noFamiliesMessage.style.display = 'none';
                }
                
                families.forEach(family => {
                    const option = document.createElement('option');
                    option.value = family.id;
                    option.textContent = family.name;
                    familySelect.appendChild(option);
                });
            }
        } catch (error) {
            console.error('خطا در بارگذاری خانواده‌ها:', error);
            
            // Hide no families message on error
            if (noFamiliesMessage) {
                noFamiliesMessage.style.display = 'none';
            }
            
            // Add error option
            const errorOption = document.createElement('option');
            errorOption.value = '';
            errorOption.textContent = 'خطا در بارگذاری خانواده‌ها';
            errorOption.disabled = true;
            familySelect.appendChild(errorOption);
        }
    }

    // Update edit family select dropdown
    async updateEditFamilySelect() {
        const familySelect = document.getElementById('edit-family-select');
        if (!familySelect) return;

        try {
            const families = await dbManager.getAllFamilies();
            familySelect.innerHTML = '<option value="">انتخاب خانواده...</option>';
            
            families.forEach(family => {
                const option = document.createElement('option');
                option.value = family.id;
                option.textContent = family.name;
                familySelect.appendChild(option);
            });
        } catch (error) {
            console.error('خطا در بارگذاری خانواده‌ها:', error);
        }
    }

    // Apply batch labels
    async applyBatchLabels() {
        if (this.selectedDesigns.size === 0) {
            this.showNotification('لطفاً حداقل یک طرح انتخاب کنید', 'error');
            return;
        }

        const tags = Array.from(document.querySelectorAll('#tag-selector input:checked')).map(cb => cb.value);
        const designType = document.getElementById('design-type').value;
        const familyAction = document.querySelector('input[name="family-action"]:checked')?.value;

        if (!designType) {
            this.showNotification('لطفاً نوع طرح را انتخاب کنید', 'error');
            return;
        }

        let newFamilyId = null;
        
        // Handle family creation/assignment
        if (familyAction === 'new' && designType === 'گل') {
            // Create new family for flower
            const familyData = {
                name: `خانواده ${designType} ${new Date().toLocaleDateString('fa-IR')}`,
                created_at: new Date().toISOString()
            };
            newFamilyId = await dbManager.addFamily(familyData);
        } else if (familyAction === 'existing') {
            const familySelect = document.getElementById('family-select');
            newFamilyId = familySelect ? parseInt(familySelect.value) : null;
        }

        // Update designs with labels
        for (const designId of this.selectedDesigns) {
            const design = this.currentDesigns.find(d => d.id === designId);
            if (design) {
                const updatedDesign = {
                    ...design,
                    tags: tags,
                    type: designType,
                    family_id: newFamilyId,
                    status: 'labeled',
                    updated_at: new Date().toISOString()
                };
                await dbManager.updateDesign(updatedDesign);
            }
        }

        await this.registerDesigns(Array.from(this.selectedDesigns));
        
        this.showNotification('برچسب‌ها با موفقیت اعمال شد', 'success');
        this.selectedDesigns.clear();
        this.updateSelectionInfo();
        await this.loadCatalog();
    }

    // Register designs with codes
    async registerDesigns(designIds) {
        for (const designId of designIds) {
            const design = this.currentDesigns.find(d => d.id === designId);
            if (design && design.status === 'labeled') {
                const code = await this.generateDesignCode(design.type);
                
                const updatedDesign = {
                    ...design,
                    code: code,
                    status: 'registered',
                    updated_at: new Date().toISOString()
                };
                await dbManager.updateDesign(updatedDesign);
                
                if (design.file) {
                    const updatedFile = {
                        ...design.file,
                        code_name: code,
                        updated_at: new Date().toISOString()
                    };
                    await dbManager.updateFile(updatedFile);
                }
                
                if (design.family_id) {
                    const familyUpdatedDesign = {
                        ...updatedDesign,
                        status: 'family-linked'
                    };
                    await dbManager.updateDesign(familyUpdatedDesign);
                }
            }
        }
    }

    // Generate unique design code
    async generateDesignCode(type) {
        const typePrefixes = {
            'گل': 'g', 'کپ گل': 'k', 'بنک': 'b', 'ابزار': 'a', 'تک': 't', 'درزی': 'd'
        };
        const prefix = typePrefixes[type] || 'x';
        const counter = await dbManager.incrementCounter(prefix);
        return `${prefix}${String(counter).padStart(3, '0')}`;
    }

    // Switch view mode
    switchViewMode(mode) {
        this.currentViewMode = mode;
        const gridView = document.getElementById('catalog-grid-view');
        const familyView = document.getElementById('family-view');
        const familyViewBtn = document.getElementById('family-view-btn');
        
        // Check if we're in the catalog tab (not in upload modal)
        const catalogTab = document.getElementById('catalog');
        const isInCatalogTab = catalogTab && catalogTab.classList.contains('active');
        
        // Update button states
        const grid2Btn = document.getElementById('grid-2-btn');
        const grid3Btn = document.getElementById('grid-3-btn');
        const grid4Btn = document.getElementById('grid-4-btn');
        
        // Remove active class from all buttons
        if (grid2Btn) grid2Btn.classList.remove('active');
        if (grid3Btn) grid3Btn.classList.remove('active');
        if (grid4Btn) grid4Btn.classList.remove('active');
        if (familyViewBtn) familyViewBtn.classList.remove('active');
        
        // Handle different view modes
        if (mode === 'family' && isInCatalogTab) {
            // Show family view only in catalog tab
            if (gridView) gridView.style.display = 'none';
            if (familyView) familyView.style.display = 'block';
            if (familyViewBtn) familyViewBtn.classList.add('active');
        } else {
            // Show grid view
            if (gridView) gridView.style.display = 'block';
            if (familyView) familyView.style.display = 'none';
            
            // Set grid density and add active class based on mode
            if (mode === 'grid-2') {
                this.setCatalogGridDensity(2);
                if (grid2Btn) grid2Btn.classList.add('active');
            } else if (mode === 'grid-3') {
                this.setCatalogGridDensity(3);
                if (grid3Btn) grid3Btn.classList.add('active');
            } else if (mode === 'grid-4') {
                this.setCatalogGridDensity(4);
                if (grid4Btn) grid4Btn.classList.add('active');
            }
            
            this.renderDesigns(this.currentDesigns);
        }
    }

    // Load catalog data
    async loadCatalog() {
        try {
            const designs = await dbManager.getAllDesignsWithFiles();
            this.currentDesigns = designs;
            this.renderDesigns(designs);
        } catch (error) {
            console.error('خطا در بارگذاری کاتالوگ:', error);
            this.showNotification('خطا در بارگذاری کاتالوگ', 'error');
        }
    }

    // Render designs in current view mode
    renderDesigns(designs) {
        this.renderGridView(designs);

        // Update stats after rendering
        this.updateCatalogStats();
    }


    // Render grid view
    renderGridView(designs) {
        const container = document.getElementById('catalog-grid-view');
        if (!container) return;

        container.innerHTML = designs.map(design => this.createDesignCard(design)).join('');
    }


    // Create design card
    createDesignCard(design) {
        const isSelected = this.selectedDesigns.has(design.id);
        const statusClass = this.getStatusClass(design.status);
        
        return `
            <div class="design-card ${isSelected ? 'selected' : ''}" data-design-id="${design.id}">
                <div class="design-checkbox">
                    <input type="checkbox" ${isSelected ? 'checked' : ''} 
                           onchange="app.toggleDesignSelection(${design.id})">
                </div>
                <div class="design-card-preview">
                    <img src="${design.file?.preview_png || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzY2NiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIFByZXZpZXc8L3RleHQ+PC9zdmc+'}" 
                         alt="Preview" class="preview-image">
                </div>
                <div class="design-card-info">
                    <div class="design-card-name">${design.file?.original_name || 'نامشخص'}</div>
                    <div class="design-card-code">${design.code || 'بدون کد'}</div>
                    <div class="design-card-type">${design.type || 'نامشخص'}</div>
                    <div class="design-card-tags">
                        ${(design.tags || []).map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>
                    <div class="design-status ${statusClass}">${this.getStatusText(design.status)}</div>
                </div>
                <div class="design-card-actions">
                    <button class="btn btn-sm btn-outline" onclick="app.editDesign(${design.id})" title="ویرایش">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="app.deleteDesign(${design.id})" title="حذف">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    // Get status class for styling
    getStatusClass(status) {
        switch (status) {
            case 'new': return 'new';
            case 'labeled': return 'labeled';
            case 'registered': return 'registered';
            case 'family-linked': return 'family-linked';
            default: return 'new';
        }
    }

    // Get status text
    getStatusText(status) {
        switch (status) {
            case 'new': return 'جدید';
            case 'labeled': return 'برچسب‌گذاری شده';
            case 'registered': return 'ثبت شده';
            case 'family-linked': return 'متصل به خانواده';
            default: return 'نامشخص';
        }
    }

    // Filter designs
    filterDesigns() {
        const searchTerm = document.getElementById('catalog-search')?.value.toLowerCase() || '';
        const filterType = document.getElementById('filter-type')?.value || '';
        const filterStatus = document.getElementById('filter-status')?.value || '';
        const filterFamily = document.getElementById('filter-family')?.value || '';
        const sortOption = document.getElementById('sort-options')?.value || 'newest';

        if (filterType === 'family') {
            // Show family view
            this.showFamilyView();
            return;
        }

        let filtered = this.currentDesigns.filter(design => {
            const matchesSearch = !searchTerm || 
                (design.file?.original_name?.toLowerCase().includes(searchTerm)) ||
                (design.code?.toLowerCase().includes(searchTerm)) ||
                (design.tags?.some(tag => tag.toLowerCase().includes(searchTerm)));

            const matchesType = !filterType || design.type === filterType;
            const matchesStatus = !filterStatus || design.status === filterStatus;
            const matchesFamily = !filterFamily || 
                (filterFamily === 'no-family' ? !design.family_id : design.family_id == filterFamily);

            return matchesSearch && matchesType && matchesStatus && matchesFamily;
        });

        filtered = this.sortDesigns(filtered, sortOption);
        this.renderDesigns(filtered);
    }

    // Show family view
    async showFamilyView() {
        try {
            const families = await dbManager.getAllFamilies();
            const designs = await dbManager.getAllDesignsWithFiles();
            
            // Group designs by family
            const familyDesigns = {};
            designs.forEach(design => {
                if (design.family_id) {
                    if (!familyDesigns[design.family_id]) {
                        familyDesigns[design.family_id] = [];
                    }
                    familyDesigns[design.family_id].push(design);
                }
            });
            
            this.renderFamilyView(families, familyDesigns);
        } catch (error) {
            console.error('خطا در بارگذاری نمای خانواده:', error);
            this.showNotification('خطا در بارگذاری نمای خانواده', 'error');
        }
    }

    // Render family view
    renderFamilyView(families, familyDesigns) {
        const container = document.getElementById('catalog-grid-view');
        if (!container) return;
        
        container.innerHTML = families.map(family => {
            const designs = familyDesigns[family.id] || [];
            const representativeDesign = designs.find(d => d.file?.preview_png) || designs[0];
            
            return `
                <div class="family-card" data-family-id="${family.id}" onclick="app.showFamilyMembers(${family.id})">
                    <div class="family-card-preview">
                        ${representativeDesign ? 
                            `<img src="${representativeDesign.file?.preview_png || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzY2NiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIFByZXZpZXc8L3RleHQ+PC9zdmc+'}" alt="Family Preview">` :
                            `<i class="fas fa-users" style="font-size: 2rem; color: #ccc;"></i>`
                        }
                    </div>
                    <div class="family-card-info">
                        <div class="family-card-name">${family.name}</div>
                        <div class="family-card-count">${designs.length} طرح</div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Show family members
    async showFamilyMembers(familyId) {
        try {
            const family = await dbManager.getFamily(familyId);
            const designs = await dbManager.getAllDesignsWithFiles();
            const familyDesigns = designs.filter(design => design.family_id === familyId);
            
            // Update family name in header
            const familyNameElement = document.getElementById('family-name');
            if (familyNameElement) {
                familyNameElement.textContent = family.name;
            }
            
            // Show family view
            const gridView = document.getElementById('catalog-grid-view');
            const familyView = document.getElementById('family-view');
            
            if (gridView) gridView.style.display = 'none';
            if (familyView) familyView.style.display = 'block';
            
            // Render family members
            this.renderFamilyMembers(familyDesigns);
        } catch (error) {
            console.error('خطا در بارگذاری اعضای خانواده:', error);
            this.showNotification('خطا در بارگذاری اعضای خانواده', 'error');
        }
    }

    // Render family members
    renderFamilyMembers(designs) {
        const container = document.getElementById('family-members');
        if (!container) return;
        
        container.innerHTML = designs.map(design => this.createDesignCard(design)).join('');
    }

    // Show catalog view
    showCatalogView() {
        const gridView = document.getElementById('catalog-grid-view');
        const familyView = document.getElementById('family-view');
        
        if (gridView) gridView.style.display = 'block';
        if (familyView) familyView.style.display = 'none';
        
        // Reset filter to show all designs
        const filterType = document.getElementById('filter-type');
        if (filterType) {
            filterType.value = '';
        }
        
        // Reload catalog
        this.loadCatalog();
    }

    // Sort designs
    sortDesigns(designs, sortOption) {
        switch (sortOption) {
            case 'newest':
                return designs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            case 'oldest':
                return designs.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
            case 'code':
                return designs.sort((a, b) => (a.code || '').localeCompare(b.code || ''));
            case 'name':
                return designs.sort((a, b) => (a.file?.original_name || '').localeCompare(b.file?.original_name || ''));
            default:
                return designs;
        }
    }

    // Update family filter
    async updateFamilyFilter() {
        const familyFilter = document.getElementById('filter-family');
        if (!familyFilter) return;

        try {
            const families = await dbManager.getAllFamilies();
            familyFilter.innerHTML = '<option value="">همه خانواده‌ها</option><option value="no-family">بدون خانواده</option>';
            
            families.forEach(family => {
                const option = document.createElement('option');
                option.value = family.id;
                option.textContent = family.name;
                familyFilter.appendChild(option);
            });
        } catch (error) {
            console.error('خطا در بارگذاری خانواده‌ها:', error);
        }
    }

    // Edit design
    editDesign(designId) {
        // TODO: Implement edit functionality
        this.showNotification('قابلیت ویرایش در حال توسعه است', 'info');
    }

    // Edit design
    async editDesign(designId) {
        try {
            const design = await dbManager.getDesignById(designId);
            if (design) {
                this.showEditModal();
                // Pre-populate edit form with design data
                this.populateEditForm(design);
            }
        } catch (error) {
            console.error('خطا در بارگذاری طرح برای ویرایش:', error);
            this.showNotification('خطا در بارگذاری طرح', 'error');
        }
    }

    // Populate edit form with design data
    populateEditForm(design) {
        // Set design type
        const designTypeSelect = document.getElementById('edit-design-type');
        if (designTypeSelect) {
            designTypeSelect.value = design.type || '';
        }

        // Set tags
        const tagCheckboxes = document.querySelectorAll('#edit-tag-selector input[type="checkbox"]');
        tagCheckboxes.forEach(checkbox => {
            checkbox.checked = (design.tags || []).includes(checkbox.value);
        });

        // Set family
        if (design.family_id) {
            const existingFamilyRadio = document.getElementById('edit-existing-family');
            if (existingFamilyRadio) {
                existingFamilyRadio.checked = true;
            }
            // Update family select
            this.updateEditFamilySelect();
        } else {
            const noFamilyRadio = document.getElementById('edit-no-family');
            if (noFamilyRadio) {
                noFamilyRadio.checked = true;
            }
        }
    }

    // Apply edit changes
    async applyEditChanges() {
        if (this.selectedDesigns.size === 0) {
            this.showNotification('لطفاً حداقل یک طرح انتخاب کنید', 'error');
            return;
        }

        const tags = Array.from(document.querySelectorAll('#edit-tag-selector input:checked')).map(cb => cb.value);
        const designType = document.getElementById('edit-design-type').value;
        const familyAction = document.querySelector('input[name="edit-family-action"]:checked')?.value;

        if (!designType) {
            this.showNotification('لطفاً نوع طرح را انتخاب کنید', 'error');
            return;
        }

        let newFamilyId = null;
        
        // Handle family assignment
        if (familyAction === 'existing') {
            const familySelect = document.getElementById('edit-family-select');
            newFamilyId = familySelect ? parseInt(familySelect.value) : null;
        }

        try {
            // Update designs with new labels
            for (const designId of this.selectedDesigns) {
                const design = this.currentDesigns.find(d => d.id === designId);
                if (design) {
                    const updatedDesign = {
                        ...design,
                        tags: tags,
                        type: designType,
                        family_id: newFamilyId,
                        status: 'labeled',
                        updated_at: new Date().toISOString()
                    };
                    await dbManager.updateDesign(updatedDesign);
                }
            }

            this.showNotification('تغییرات با موفقیت اعمال شد', 'success');
            this.selectedDesigns.clear();
            this.updateSelectionInfo();
            await this.loadCatalog();
            this.closeEditModal();
            
        } catch (error) {
            console.error('خطا در اعمال تغییرات:', error);
            this.showNotification('خطا در اعمال تغییرات', 'error');
        }
    }

    // Delete design
    async deleteDesign(designId) {
        if (confirm('آیا از حذف این طرح اطمینان دارید؟')) {
            try {
                await dbManager.deleteDesign(designId);
                this.showNotification('طرح با موفقیت حذف شد', 'success');
                await this.loadCatalog();
            } catch (error) {
                console.error('خطا در حذف طرح:', error);
                this.showNotification('خطا در حذف طرح', 'error');
            }
        }
    }

    // Family view methods
    showFamilyView(familyId) {
        const catalogContainer = document.getElementById('catalog-container');
        const familyView = document.getElementById('family-view');
        
        if (catalogContainer) catalogContainer.style.display = 'none';
        if (familyView) familyView.style.display = 'block';
        
        this.loadFamilyView(familyId);
    }

    showCatalogView() {
        const catalogContainer = document.getElementById('catalog-container');
        const familyView = document.getElementById('family-view');
        
        if (catalogContainer) catalogContainer.style.display = 'block';
        if (familyView) familyView.style.display = 'none';
    }

    async loadFamilyView(familyId) {
        try {
            if (!familyId) {
                console.warn('No family ID provided to loadFamilyView');
                return;
            }
            
            const family = await dbManager.getFamilyWithMembers(familyId);
            const familyName = document.getElementById('family-name');
            if (familyName) {
                familyName.textContent = family.name;
            }
            
            this.renderFamilyMembers(family.members || []);
        } catch (error) {
            console.error('خطا در بارگذاری خانواده:', error);
            this.showNotification('خطا در بارگذاری خانواده', 'error');
        }
    }

    renderFamilyMembers(members) {
        const container = document.getElementById('family-members');
        if (!container) return;

        container.innerHTML = members.map(member => this.createFamilyMemberCard(member)).join('');
    }

    createFamilyMemberCard(member) {
        return `
            <div class="family-member-card ${member.is_representative ? 'representative' : ''}">
                <div class="family-member-preview">
                    <img src="${member.file?.preview_png || ''}" alt="Preview">
                </div>
                <div class="family-member-info">
                    <div class="member-name">${member.file?.original_name || 'نامشخص'}</div>
                    <div class="member-code">${member.code || 'بدون کد'}</div>
                    <div class="member-type">${member.type || 'نامشخص'}</div>
                </div>
            </div>
        `;
    }

    showAddFamilyMemberModal() {
        // TODO: Implement add family member functionality
        this.showNotification('قابلیت افزودن عضو خانواده در حال توسعه است', 'info');
    }

    // Render edit designs
    renderEditDesigns(designs) {
        const container = document.getElementById('edit-designs-grid');
        if (!container) return;

        container.innerHTML = designs.map(design => this.createEditDesignItem(design)).join('');
    }

    // Create edit design item
    createEditDesignItem(design) {
        const isSelected = this.selectedDesigns.has(design.id);
        
        return `
            <div class="edit-design-item ${isSelected ? 'selected' : ''}" data-design-id="${design.id}">
                <div class="edit-design-preview">
                    <img src="${design.file?.preview_png || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzY2NiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIFByZXZpZXc8L3RleHQ+PC9zdmc+'}" 
                         alt="Preview">
                </div>
                <div class="edit-design-info">
                    <div class="edit-design-name">${design.file?.original_name || 'نامشخص'}</div>
                    <div class="edit-design-code">${design.code || 'بدون کد'}</div>
                    <div class="edit-design-type">${design.type || 'نامشخص'}</div>
                    <div class="edit-design-tags">
                        ${(design.tags || []).map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    // Update edit family select
    async updateEditFamilySelect() {
        const familySelect = document.getElementById('edit-family-select');
        if (!familySelect) return;

        try {
            const families = await dbManager.getAllFamilies();
            familySelect.innerHTML = '<option value="">انتخاب خانواده...</option>';
            
            families.forEach(family => {
                const option = document.createElement('option');
                option.value = family.id;
                option.textContent = family.name;
                familySelect.appendChild(option);
            });
        } catch (error) {
            console.error('خطا در بارگذاری خانواده‌ها:', error);
        }
    }

    // Load catalog designs
    async loadCatalog() {
        try {
            console.log('Loading catalog designs...');
            
            // Debug: Check what's in the database
            const allFiles = await dbManager.getAllFiles();
            const allDesigns = await dbManager.getAllDesigns();
            console.log('All files in database:', allFiles);
            console.log('All designs in database:', allDesigns);
            
            const designs = await dbManager.getAllDesignsWithFiles();
            console.log('Loaded designs with files:', designs);
            
            this.currentDesigns = designs;
            this.renderCatalog(designs);
            this.updateCatalogStats();
            this.updateFamilyFilter();
            
            console.log('Catalog loaded successfully with', designs.length, 'designs');
        } catch (error) {
            console.error('خطا در بارگذاری کاتالوگ:', error);
            this.showNotification('خطا در بارگذاری کاتالوگ', 'error');
        }
    }

    // Render catalog designs
    renderCatalog(designs) {
        const container = document.getElementById('catalog-grid-view');
        if (!container) {
            console.error('Catalog grid view container not found');
            return;
        }

        if (designs.length === 0) {
            container.innerHTML = `
                <div class="empty-catalog">
                    <i class="fas fa-images" style="font-size: 3rem; color: #ccc; margin-bottom: 1rem;"></i>
                    <h3>هیچ طرحی یافت نشد</h3>
                    <p>برای شروع، طرح‌های خود را بارگذاری کنید</p>
                    <button class="btn btn-primary" onclick="app.showUploadModal()">
                        <i class="fas fa-upload"></i> بارگذاری طرح‌ها
                    </button>
                </div>
            `;
            return;
        }

        container.innerHTML = designs.map(design => this.createDesignCard(design)).join('');
    }

    // Create design card
    createDesignCard(design) {
        const isSelected = this.selectedDesigns.has(design.id);
        const statusClass = this.getStatusClass(design.status);
        const statusText = this.getStatusText(design.status);
        
        return `
            <div class="design-card ${isSelected ? 'selected' : ''}" data-design-id="${design.id}" onclick="app.toggleDesignSelection(${design.id})">
                <div class="design-preview">
                    <img src="${design.file?.preview_png || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzY2NiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIFByZXZpZXc8L3RleHQ+PC9zdmc+'}" 
                         alt="Preview" class="preview-image">
                    <div class="design-overlay">
                        <div class="design-actions">
                            <button class="btn btn-sm btn-outline" onclick="event.stopPropagation(); app.editDesign(${design.id})" title="ویرایش">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-outline" onclick="event.stopPropagation(); app.deleteDesign(${design.id})" title="حذف">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
                <div class="design-info">
                    <div class="design-name">${design.file?.original_name || 'نامشخص'}</div>
                    <div class="design-code">${design.code || 'بدون کد'}</div>
                    <div class="design-type">${design.type || 'نامشخص'}</div>
                    <div class="design-tags">
                        ${(design.tags || []).map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>
                    <div class="design-status ${statusClass}">${statusText}</div>
                </div>
            </div>
        `;
    }

    // Get status class for styling
    getStatusClass(status) {
        switch (status) {
            case 'new': return 'status-new';
            case 'labeled': return 'status-labeled';
            case 'registered': return 'status-registered';
            case 'family-linked': return 'status-family-linked';
            default: return 'status-unknown';
        }
    }

    // Get status text
    getStatusText(status) {
        switch (status) {
            case 'new': return 'جدید';
            case 'labeled': return 'برچسب‌گذاری شده';
            case 'registered': return 'ثبت شده';
            case 'family-linked': return 'متصل به خانواده';
            default: return 'نامشخص';
        }
    }

    // Toggle design selection
    toggleDesignSelection(designId) {
        if (this.selectedDesigns.has(designId)) {
            this.selectedDesigns.delete(designId);
        } else {
            this.selectedDesigns.add(designId);
        }
        
        // Update UI
        const card = document.querySelector(`[data-design-id="${designId}"]`);
        if (card) {
            card.classList.toggle('selected');
        }
        
        this.updateSelectionInfo();
    }

    // Update selection info
    updateSelectionInfo() {
        const selectedCount = document.getElementById('catalog-selected');
        if (selectedCount) {
            selectedCount.textContent = this.selectedDesigns.size;
        }
    }

    // Filter designs
    async filterDesigns() {
        try {
            const searchTerm = document.getElementById('catalog-search')?.value.toLowerCase() || '';
            const typeFilter = document.getElementById('filter-type')?.value || '';
            const statusFilter = document.getElementById('filter-status')?.value || '';
            const familyFilter = document.getElementById('filter-family')?.value || '';
            const sortOption = document.getElementById('sort-options')?.value || 'newest';

            let filteredDesigns = [...this.currentDesigns];

            // Apply search filter
            if (searchTerm) {
                filteredDesigns = filteredDesigns.filter(design => 
                    (design.file?.original_name || '').toLowerCase().includes(searchTerm) ||
                    (design.code || '').toLowerCase().includes(searchTerm) ||
                    (design.type || '').toLowerCase().includes(searchTerm) ||
                    (design.tags || []).some(tag => tag.toLowerCase().includes(searchTerm))
                );
            }

            // Apply type filter
            if (typeFilter) {
                filteredDesigns = filteredDesigns.filter(design => design.type === typeFilter);
            }

            // Apply status filter
            if (statusFilter) {
                filteredDesigns = filteredDesigns.filter(design => design.status === statusFilter);
            }

            // Apply family filter
            if (familyFilter) {
                if (familyFilter === 'no-family') {
                    filteredDesigns = filteredDesigns.filter(design => !design.family_id);
                } else if (familyFilter) {
                    filteredDesigns = filteredDesigns.filter(design => design.family_id == familyFilter);
                }
            }

            // Sort designs
            filteredDesigns = this.sortDesigns(filteredDesigns, sortOption);

            // Render filtered designs
            this.renderCatalog(filteredDesigns);
            this.updateCatalogStats();

        } catch (error) {
            console.error('خطا در فیلتر کردن طرح‌ها:', error);
        }
    }
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new OrderManagementApp();
});
