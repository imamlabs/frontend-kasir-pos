document.addEventListener('DOMContentLoaded', function () {
    // ===============================================
    // FUNGSI-FUNGSI GLOBAL (Bisa dipakai di banyak halaman)
    // ===============================================
    function formatRupiah(number) { 
        // Menggunakan new Intl.NumberFormat untuk performa yang lebih baik
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number); 
    }
    
    
    const liveToastEl = document.getElementById('liveToast');
    const liveToast = liveToastEl ? new bootstrap.Toast(liveToastEl) : null;
    function showToast(message) {
        if (liveToast) {
            liveToastEl.querySelector('.toast-body').textContent = message;
            liveToast.show();
        }
    }


    // ===============================================
    // FUNGSI UNTUK HALAMAN DASHBOARD
    // ===============================================
    if (document.querySelector('.dashboard-grid')) {
        
        // Opsi umum untuk grafik sparkline di kartu
        const sparklineOptions = {
            chart: { type: 'area', height: 60, sparkline: { enabled: true } },
            stroke: { curve: 'straight', width: 2 },
            fill: { opacity: 0.2 },
            yaxis: { min: 0 },
            colors: ['#ffffff'],
            tooltip: { enabled: false },
        };

        // Render 12 grafik sparkline (contoh data acak)
        const generateData = () => Array.from({length: 8}, () => Math.floor(Math.random() * 100));
        for (let i = 1; i <= 12; i++) {
            const el = document.querySelector("#spark" + i);
            if (el) {
                let options = {...sparklineOptions, series: [{ data: generateData() }]};
                if(i >= 9) { // Ganti tipe chart untuk data master
                    options.chart.type = 'bar';
                    options.plotOptions = { bar: { columnWidth: '80%'} };
                }
                new ApexCharts(el, options).render();
            }
        }

        // Opsi umum untuk Chart.js
        Chart.defaults.font.family = "'Poppins', sans-serif";

        // Grafik Utama: Penjualan Harian (Chart.js)
        const dailyCtx = document.getElementById('dailySalesChart');
        if (dailyCtx) {
            new Chart(dailyCtx, {
                type: 'bar',
                data: {
                    labels: ['01', '02', '03', '04', '05', '06', '07'],
                    datasets: [
                        { label: 'Penjualan', data: [150000, 200000, 180000, 220000, 250000, 210000, 275000], backgroundColor: '#4e73df', borderRadius: 4 },
                        { label: 'Laba', data: [45000, 60000, 55000, 65000, 75000, 62000, 80000], backgroundColor: '#1cc88a', borderRadius: 4 }
                    ]
                },
                options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } }
            });
        }
        
        // Grafik Utama: Penjualan Bulanan (Chart.js)
        const monthlyCtx = document.getElementById('monthlySalesChart');
        if (monthlyCtx) {
            new Chart(monthlyCtx, {
                type: 'bar',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'],
                    datasets: [
                        { label: 'Penjualan', data: [4500000, 5200000, 4800000, 5500000, 6000000, 5300000], backgroundColor: '#4e73df', borderRadius: 4 },
                        { label: 'Laba', data: [1200000, 1500000, 1400000, 1600000, 1800000, 1550000], backgroundColor: '#1cc88a', borderRadius: 4 }
                    ]
                },
                options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } }
            });
        }
    }
    // ===============================================
    // FUNGSI UNTUK HALAMAN KATEGORI (kategori.html)
    // ===============================================
    if (document.getElementById('kategoriTable')) {
        let categoryData = [
            { id: 1, name: 'Makanan Ringan', productCount: 5 },
            { id: 2, name: 'Minuman Dingin', productCount: 8 },
            { id: 3, name: 'ATK', productCount: 12 },
            { id: 4, name: 'Kebutuhan Dapur', productCount: 7 },
            { id: 5, name: 'Obat-obatan', productCount: 15 }
        ];

        const categoryModal = new bootstrap.Modal(document.getElementById('categoryModal'));
        const confirmDeleteModal = new bootstrap.Modal(document.getElementById('confirmDeleteModal'));
        const liveToastEl = document.getElementById('liveToast');
        const liveToast = new bootstrap.Toast(liveToastEl);
        let categoryToDeleteId = null;

        const kategoriTable = new DataTable('#kategoriTable', {
            data: categoryData,
            columns: [
                { "data": null, "render": (data, type, row, meta) => meta.row + 1 },
                { "data": "name" },
                { "data": "productCount" },
                { "data": "id", "render": id => `<button class="btn btn-sm btn-edit me-2" data-id="${id}">Edit</button><button class="btn btn-sm btn-delete" data-id="${id}">Hapus</button>`, "orderable": false }
            ]
        });

        function showToast(message) {
            liveToastEl.querySelector('.toast-body').textContent = message;
            liveToast.show();
        }

        function refreshTable() {
            kategoriTable.clear().rows.add(categoryData).draw();
        }

        document.getElementById('addCategoryBtn').addEventListener('click', function() {
            document.getElementById('categoryForm').reset();
            document.getElementById('categoryId').value = '';
            document.getElementById('categoryModalLabel').textContent = 'Tambah Kategori Baru';
        });

        document.getElementById('categoryForm').addEventListener('submit', function(e) {
            e.preventDefault();
            const category = {
                id: document.getElementById('categoryId').value,
                name: document.getElementById('categoryName').value,
                productCount: 0 // Default untuk kategori baru
            };

            if (category.id) { // Mode Edit
                const index = categoryData.findIndex(c => c.id == category.id);
                categoryData[index].name = category.name;
                showToast('Kategori berhasil diperbarui!');
            } else { // Mode Tambah
                category.id = Date.now();
                categoryData.push(category);
                showToast('Kategori baru berhasil ditambahkan!');
            }
            refreshTable();
            categoryModal.hide();
        });

        document.getElementById('kategoriTable').addEventListener('click', function(e) {
            const target = e.target.closest('button');
            if (!target) return;

            const id = target.getAttribute('data-id');

            if (target.classList.contains('btn-edit')) {
                const category = categoryData.find(c => c.id == id);
                document.getElementById('categoryId').value = category.id;
                document.getElementById('categoryName').value = category.name;
                document.getElementById('categoryModalLabel').textContent = 'Edit Kategori';
                categoryModal.show();
            }

            if (target.classList.contains('btn-delete')) {
                categoryToDeleteId = id;
                confirmDeleteModal.show();
            }
        });

        document.getElementById('confirmDeleteBtn').addEventListener('click', function() {
            categoryData = categoryData.filter(c => c.id != categoryToDeleteId);
            refreshTable();
            confirmDeleteModal.hide();
            showToast('Kategori berhasil dihapus!');
        });
    }
  // ===============================================
    // HALAMAN PRODUK (produk.html) - DENGAN FUNGSI LENGKAP
    // ===============================================
    if (document.getElementById('produkTable')) {
        let productData = [
            { id: 1, name: 'Pensil 2B', barcode: '89900001', category: 'ATK', purchasePrice: 1500, sellPrice: 2500, stock: 100, unit: 'Pcs' },
            { id: 2, name: 'Aqua 600ml', barcode: '89900002', category: 'Minuman Dingin', purchasePrice: 2000, sellPrice: 3000, stock: 150, unit: 'Pcs' },
            { id: 3, name: 'Buku Tulis Sidu', barcode: '89900003', category: 'ATK', purchasePrice: 3000, sellPrice: 4000, stock: 80, unit: 'Pcs' },
            { id: 4, name: 'Chitato Sapi Panggang', barcode: '89900004', category: 'Makanan Ringan', purchasePrice: 8000, sellPrice: 11000, stock: 120, unit: 'Pcs' },
            { id: 5, name: 'Teh Botol Sosro', barcode: '89900005', category: 'Minuman Dingin', purchasePrice: 2500, sellPrice: 3500, stock: 200, unit: 'Pcs' },
            { id: 6, name: 'Indomie Goreng', barcode: '89900006', category: 'Makanan Ringan', purchasePrice: 2000, sellPrice: 2800, stock: 300, unit: 'Pcs' },
            { id: 7, name: 'Pulpen Pilot G2', barcode: '89900007', category: 'ATK', purchasePrice: 12000, sellPrice: 15000, stock: 50, unit: 'Pcs' },
            { id: 8, name: 'Coca-Cola 1L', barcode: '89900008', category: 'Minuman Dingin', purchasePrice: 9000, sellPrice: 12000, stock: 75, unit: 'Pcs' },
            { id: 9, name: 'Kertas HVS A4', barcode: '89900009', category: 'ATK', purchasePrice: 45000, sellPrice: 52000, stock: 40, unit: 'Rim' },
            { id: 10, name: 'Beng-Beng Share It', barcode: '89900010', category: 'Makanan Ringan', purchasePrice: 10000, sellPrice: 13000, stock: 90, unit: 'Pcs' },
            { id: 11, name: 'Beras Sania 5kg', barcode: '89900011', category: 'Kebutuhan Dapur', purchasePrice: 65000, sellPrice: 72000, stock: 30, unit: 'Kg' }
        ];

        const productModal = new bootstrap.Modal(document.getElementById('productModal'));
        const barcodeModal = new bootstrap.Modal(document.getElementById('barcodeModal'));
        const confirmDeleteModal = new bootstrap.Modal(document.getElementById('confirmDeleteModal'));
        let productToDeleteId = null;

        const produkTable = new DataTable('#produkTable', {
            data: productData,
            columns: [
                { "data": "id", "render": id => `<input type="checkbox" class="form-check-input product-checkbox" data-id="${id}">`, "orderable": false },
                { "data": "name" },
                { "data": "barcode" },
                { "data": "category" },
                { "data": "sellPrice", "render": data => formatRupiah(data) },
                { "data": "stock" },
                { "data": "id", "render": id => `<button class="btn btn-sm btn-info text-white me-2 btn-edit" data-id="${id}">Edit</button><button class="btn btn-sm btn-danger btn-delete" data-id="${id}">Hapus</button>`, "orderable": false }
            ]
        });

        function refreshProductTable() {
            produkTable.clear().rows.add(productData).draw();
        }

        // --- Event Listener untuk tombol "Tambah Produk" ---
        $('#addProductBtn').on('click', function() {
            $('#productForm')[0].reset();
            $('#productId').val('');
            $('#productModalLabel').text('Tambah Produk Baru');
            $('#imagePreview').attr('src', 'https://i.ibb.co/9vjD59p/placeholder.png');
        });

        // --- Event Listener untuk Form Submit (Tambah & Edit) ---
        $('#productForm').on('submit', function(e) {
            e.preventDefault();
            const product = {
                id: $('#productId').val(),
                name: $('#productName').val(), barcode: $('#productBarcode').val(), category: $('#productCategory').val(),
                unit: $('#productUnit').val(), purchasePrice: parseFloat($('#purchasePrice').val()), 
                sellPrice: parseFloat($('#sellPrice').val()), stock: parseInt($('#productStock').val())
            };

            if (product.id) { // Mode Edit
                const index = productData.findIndex(p => p.id == product.id);
                productData[index] = { ...productData[index], ...product };
                showToast('Produk berhasil diperbarui!');
            } else { // Mode Tambah
                product.id = Date.now(); // ID unik sederhana
                productData.push(product);
                showToast('Produk baru berhasil ditambahkan!');
            }
            refreshProductTable();
            productModal.hide();
        });

        // --- Event Listener untuk klik tombol Edit dan Hapus di dalam tabel ---
        $('#produkTable tbody').on('click', 'button', function() {
            const id = $(this).data('id');
            if ($(this).hasClass('btn-edit')) {
                const product = productData.find(p => p.id == id);
                $('#productId').val(product.id);
                $('#productName').val(product.name);
                $('#productBarcode').val(product.barcode);
                $('#productCategory').val(product.category);
                $('#productUnit').val(product.unit);
                $('#purchasePrice').val(product.purchasePrice);
                $('#sellPrice').val(product.sellPrice);
                $('#productStock').val(product.stock);
                $('#productModalLabel').text('Edit Produk');
                productModal.show();
            } else if ($(this).hasClass('btn-delete')) {
                productToDeleteId = id;
                confirmDeleteModal.show();
            }
        });

        // --- Event Listener untuk tombol konfirmasi hapus di modal ---
        $('#confirmDeleteBtn').on('click', function() {
            productData = productData.filter(p => p.id != productToDeleteId);
            refreshProductTable();
            confirmDeleteModal.hide();
            showToast('Produk berhasil dihapus!');
        });
        
        // --- Event listener untuk tombol Cetak Barcode ---
        $('#printBarcodeBtn').on('click', function() {
            const selectedIds = [];
            $('.product-checkbox:checked').each(function() { selectedIds.push($(this).data('id')); });
            if (selectedIds.length === 0) { alert('Pilih produk terlebih dahulu!'); return; }
            const barcodeContainer = $('#barcode-container');
            barcodeContainer.empty();
            selectedIds.forEach(id => {
                const product = productData.find(p => p.id == id);
                if(product) {
                    const barcodeItem = `<div class="barcode-item"><span>${product.name}</span><svg class="barcode" jsbarcode-format="CODE128" jsbarcode-value="${product.barcode}" jsbarcode-textmargin="0" jsbarcode-fontoptions="bold"></svg><span>${formatRupiah(product.sellPrice)}</span></div>`;
                    barcodeContainer.append(barcodeItem);
                }
            });
            JsBarcode(".barcode").init();
            barcodeModal.show();
        });
    }
    // ===============================================
    // FUNGSI UNTUK HALAMAN ADMIN (admin.html)
    // ===============================================
    if (document.getElementById('adminTable')) {
        let adminData = [
            { id: 1, name: 'Administrator Jhon', username: 'admin', level: 'Admin', status: 'Aktif' },
            { id: 2, name: 'Super User', username: 'superuser', level: 'Admin', status: 'Aktif' },
            { id: 3, name: 'Inactive Admin', username: 'inactive', level: 'Admin', status: 'Tidak Aktif' }
        ];

        const adminModal = new bootstrap.Modal(document.getElementById('adminModal'));
        const confirmDeleteModal = new bootstrap.Modal(document.getElementById('confirmDeleteModal'));
        let adminToDeleteId = null;

        const adminTable = new DataTable('#adminTable', {
            data: adminData,
            columns: [
                { "data": null, "render": (data, type, row, meta) => meta.row + 1 },
                { "data": "name" },
                { "data": "username" },
                { "data": "level" },
                { "data": "status", "render": status => `<span class="badge ${status === 'Aktif' ? 'badge-status-aktif' : 'badge-status-tidak-aktif'}">${status}</span>` },
                { "data": "id", "render": id => `<button class="btn btn-sm btn-info text-white me-2 btn-edit" data-id="${id}">Edit</button><button class="btn btn-sm btn-danger btn-delete" data-id="${id}">Hapus</button>`, "orderable": false }
            ]
        });

        function refreshAdminTable() {
            adminTable.clear().rows.add(adminData).draw();
        }

        $('#addAdminBtn').on('click', function() {
            $('#adminForm')[0].reset();
            $('#adminId').val('');
            $('#adminModalLabel').text('Tambah Admin Baru');
            $('#password-section').show();
            $('#adminPassword').prop('required', true);
            $('#adminConfirmPassword').prop('required', true);
        });

        $('#adminForm').on('submit', function(e) {
            e.preventDefault();
            // Logika simpan data
            showToast('Data admin berhasil disimpan!');
            adminModal.hide();
        });

        $('#adminTable tbody').on('click', 'button', function() {
            const id = $(this).data('id');
            const admin = adminData.find(a => a.id == id);

            if ($(this).hasClass('btn-edit')) {
                $('#adminId').val(admin.id);
                $('#adminName').val(admin.name);
                $('#adminUsername').val(admin.username);
                $('#adminStatus').val(admin.status);
                
                $('#adminModalLabel').text('Edit Admin');
                $('#password-section').hide(); // Sembunyikan field password saat edit
                $('#adminPassword').prop('required', false);
                $('#adminConfirmPassword').prop('required', false);

                adminModal.show();
            } else if ($(this).hasClass('btn-delete')) {
                adminToDeleteId = id;
                confirmDeleteModal.show();
            }
        });

        $('#confirmDeleteBtn').on('click', function() {
            adminData = adminData.filter(a => a.id != adminToDeleteId);
            refreshAdminTable();
            confirmDeleteModal.hide();
            showToast('Admin berhasil dihapus!');
        });
    }
    // ===============================================
    // FUNGSI UNTUK HALAMAN KASIR (kasir.html)
    // ===============================================
    if (document.getElementById('kasirTable')) {
        let kasirData = [
            { id: 1, name: 'Donny Kurniawan', username: 'donny', level: 'Kasir', status: 'Aktif' },
            { id: 2, name: 'Adonia Vincent', username: 'adonia', level: 'Kasir', status: 'Aktif' },
            { id: 3, name: 'Budi Santoso', username: 'budi', level: 'Kasir', status: 'Tidak Aktif' }
        ];

        const kasirModal = new bootstrap.Modal(document.getElementById('kasirModal'));
        const confirmDeleteModal = new bootstrap.Modal(document.getElementById('confirmDeleteModal'));
        let kasirToDeleteId = null;

        const kasirTable = new DataTable('#kasirTable', {
            data: kasirData,
            columns: [
                { "data": null, "render": (data, type, row, meta) => meta.row + 1 },
                { "data": "name" },
                { "data": "username" },
                { "data": "level" },
                { "data": "status", "render": status => `<span class="badge ${status === 'Aktif' ? 'badge-status-aktif' : 'badge-status-tidak-aktif'}">${status}</span>` },
                { "data": "id", "render": id => `<button class="btn btn-sm btn-info text-white me-2 btn-edit" data-id="${id}">Edit</button><button class="btn btn-sm btn-danger btn-delete" data-id="${id}">Hapus</button>`, "orderable": false }
            ]
        });

        function refreshKasirTable() {
            kasirTable.clear().rows.add(kasirData).draw();
        }

        $('#addKasirBtn').on('click', function() {
            $('#kasirForm')[0].reset();
            $('#kasirId').val('');
            $('#kasirModalLabel').text('Tambah Kasir Baru');
            $('#password-section-kasir').show();
            $('#kasirPassword').prop('required', true);
            $('#kasirConfirmPassword').prop('required', true);
        });

        $('#kasirForm').on('submit', function(e) {
            e.preventDefault();
            // Logika simpan data
            showToast('Data kasir berhasil disimpan!');
            kasirModal.hide();
        });

        $('#kasirTable tbody').on('click', 'button', function() {
            const id = $(this).data('id');
            const kasir = kasirData.find(k => k.id == id);

            if ($(this).hasClass('btn-edit')) {
                $('#kasirId').val(kasir.id);
                $('#kasirName').val(kasir.name);
                $('#kasirUsername').val(kasir.username);
                $('#kasirStatus').val(kasir.status);
                
                $('#kasirModalLabel').text('Edit Kasir');
                $('#password-section-kasir').hide(); // Sembunyikan field password saat edit
                $('#kasirPassword').prop('required', false);
                $('#kasirConfirmPassword').prop('required', false);

                kasirModal.show();
            } else if ($(this).hasClass('btn-delete')) {
                kasirToDeleteId = id;
                confirmDeleteModal.show();
            }
        });

        $('#confirmDeleteBtn').on('click', function() {
            kasirData = kasirData.filter(k => k.id != kasirToDeleteId);
            refreshKasirTable();
            confirmDeleteModal.hide();
            showToast('Kasir berhasil dihapus!');
        });
    }
    // ===============================================
    // FUNGSI UNTUK HALAMAN PIMPINAN (pimpinan.html)
    // ===============================================
    if (document.getElementById('pimpinan-display-area')) {
        let pimpinanData = [
            { id: 1, name: 'Pimpinan Utama', username: 'pimpinan', status: 'Aktif', permissions: { dashboard: true, produk: false, laporan: true } },
            { id: 2, name: 'Manajer Cabang', username: 'manajer', status: 'Aktif', permissions: { dashboard: false, produk: true, laporan: true } }
        ];

        const pimpinanModal = new bootstrap.Modal(document.getElementById('pimpinanModal'));
        const cardView = $('#card-view-pimpinan');
        const tableView = $('#table-view-pimpinan');

        function renderPimpinanCards(data) {
            cardView.empty();
            data.forEach(pimpinan => {
                let permissionsHTML = '';
                if(pimpinan.permissions.dashboard) permissionsHTML += '<i class="fas fa-tachometer-alt" title="Dashboard"></i>';
                if(pimpinan.permissions.produk) permissionsHTML += '<i class="fas fa-box-open" title="Produk"></i>';
                if(pimpinan.permissions.laporan) permissionsHTML += '<i class="fas fa-file-alt" title="Laporan"></i>';

                const cardHTML = `
                <div class="col-lg-4 col-md-6">
                    <div class="pimpinan-card">
                        <div class="pimpinan-card-body">
                            <img src="https://i.pravatar.cc/150?u=${pimpinan.id}" alt="${pimpinan.name}" class="pimpinan-avatar">
                            <h5 class="pimpinan-name">${pimpinan.name}</h5>
                            <p class="pimpinan-username">@${pimpinan.username}</p>
                            <span class="badge ${pimpinan.status === 'Aktif' ? 'badge-status-aktif' : 'badge-status-tidak-aktif'}">${pimpinan.status}</span>
                            <div class="pimpinan-permissions">
                                <h6>Hak Akses</h6>
                                <div class="permissions-list">${permissionsHTML}</div>
                            </div>
                        </div>
                        <div class="pimpinan-card-footer">
                            <button class="btn btn-sm btn-info text-white btn-edit" data-id="${pimpinan.id}">Edit</button>
                            <button class="btn btn-sm btn-danger btn-delete" data-id="${pimpinan.id}">Hapus</button>
                        </div>
                    </div>
                </div>`;
                cardView.append(cardHTML);
            });
        }
        
        // --- Inisialisasi & Render Awal ---
        renderPimpinanCards(pimpinanData);

        // --- Logika View Toggler ---
        $('#card-view-btn').on('click', function() {
            $(this).addClass('active').siblings().removeClass('active');
            cardView.removeClass('d-none');
            tableView.addClass('d-none');
        });
        $('#table-view-btn').on('click', function() {
            $(this).addClass('active').siblings().removeClass('active');
            cardView.addClass('d-none');
            tableView.removeClass('d-none');
        });

        // --- Logika Modal ---
        $('#addPimpinanBtn').on('click', function() {
            $('#pimpinanForm')[0].reset();
            $('#pimpinanId').val('');
            $('#pimpinanModalLabel').text('Tambah Pimpinan Baru');
            $('#password-section-pimpinan').show();
            $('#pimpinanPassword').prop('required', true);
        });

        $(document).on('click', '.pimpinan-card .btn-edit', function() {
             const id = $(this).data('id');
             const pimpinan = pimpinanData.find(p => p.id == id);
             $('#pimpinanId').val(pimpinan.id);
             $('#pimpinanName').val(pimpinan.name);
             $('#pimpinanUsername').val(pimpinan.username);
             $('#pimpinanStatus').val(pimpinan.status);
             // Set checkboxes
             $('#permDashboard').prop('checked', pimpinan.permissions.dashboard);
             $('#permProduk').prop('checked', pimpinan.permissions.produk);
             $('#permLaporan').prop('checked', pimpinan.permissions.laporan);

             $('#pimpinanModalLabel').text('Edit Pimpinan');
             $('#password-section-pimpinan').hide();
             $('#pimpinanPassword').prop('required', false);
             pimpinanModal.show();
        });
    }
   
    // ===============================================
    // FUNGSI UNTUK HALAMAN PENJUALAN TERPADU (penjualan.html)
    // ===============================================
    if (document.getElementById('penjualanTab')) {
        
        // --- LOGIKA UNTUK TAB KASIR ---
        const productData = [
            { id: 1, name: 'Pensil 2B', price: 2500, category: 'ATK', image: 'https://picsum.photos/seed/pensil/200' },
            { id: 2, name: 'Aqua 600ml', price: 3000, category: 'Minuman', image: 'https://picsum.photos/seed/aqua/200' },
            { id: 3, name: 'Buku Tulis Sidu', price: 4000, category: 'ATK', image: 'https://picsum.photos/seed/buku/200' },
            { id: 4, name: 'Chitato Sapi Panggang', price: 11000, category: 'Makanan', image: 'https://picsum.photos/seed/chitato/200' }
            // ...data produk lainnya
        ];
        let cart = [];
        const productGrid = document.getElementById('product-grid');
        const cartItemsContainer = document.getElementById('cart-items');
        const productCardTemplate = document.getElementById('product-card-template');
        const cartItemTemplate = document.getElementById('cart-item-template');
        const paymentModal = new bootstrap.Modal(document.getElementById('paymentModal'));
        const receiptModal = new bootstrap.Modal(document.getElementById('receiptModal'));

        function renderProducts(products) {
            productGrid.innerHTML = '';
            products.forEach(product => {
                const card = productCardTemplate.content.cloneNode(true);
                card.querySelector('.product-card').dataset.id = product.id;
                card.querySelector('img').src = product.image;
                card.querySelector('.card-title').textContent = product.name;
                card.querySelector('.card-price').textContent = formatRupiah(product.price);
                productGrid.appendChild(card);
            });
        }
        
        function renderCart() {
            cartItemsContainer.innerHTML = '';
            if (cart.length === 0) {
                cartItemsContainer.innerHTML = '<div class="empty-cart-message"><i class="fas fa-dolly-flatbed"></i><p>Keranjang masih kosong</p></div>';
                $('#btn-bayar').prop('disabled', true);
            } else {
                cart.forEach(item => {
                    const cartItem = cartItemTemplate.content.cloneNode(true);
                    cartItem.querySelector('.cart-item').dataset.id = item.id;
                    cartItem.querySelector('.item-name').textContent = item.name;
                    cartItem.querySelector('.item-price').textContent = formatRupiah(item.price);
                    cartItem.querySelector('input').value = item.qty;
                    cartItem.querySelector('.item-total').textContent = formatRupiah(item.price * item.qty);
                    cartItemsContainer.appendChild(cartItem);
                });
                $('#btn-bayar').prop('disabled', false);
            }
            updateSummary();
        }

        function updateSummary() {
            const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
            const tax = subtotal * 0.11;
            const grandTotal = subtotal + tax;
            $('#subtotal').text(formatRupiah(subtotal));
            $('#tax').text(formatRupiah(tax));
            $('#grand-total').text(formatRupiah(grandTotal));
            $('#payment-total').text(formatRupiah(grandTotal));
        }

        productGrid.addEventListener('click', function(e){
            const card = e.target.closest('.product-card');
            if(card) {
                const productId = card.dataset.id;
                const product = productData.find(p => p.id == productId);
                const itemInCart = cart.find(item => item.id == productId);
                if (itemInCart) { itemInCart.qty++; } else { cart.unshift({ ...product, qty: 1 }); }
                renderCart();
            }
        });

        cartItemsContainer.addEventListener('click', function(e) { /* ... (logika sama seperti sebelumnya) ... */ });
        $('#btn-confirm-payment').on('click', function(){ /* ... (logika sama seperti sebelumnya) ... */ });
        
        renderProducts(productData);
        renderCart();

        // --- LOGIKA UNTUK TAB RIWAYAT TRANSAKSI ---
        const transactionData = [
            { id: 1, invoice: 'INV20250806001', date: '2025-08-06', kasir: 'Donny Kurniawan', customer: 'Umum', total: 15500, items: [{name: 'Aqua 600ml', qty: 5, price: 3000}] },
            { id: 2, invoice: 'INV20250806002', date: '2025-08-06', kasir: 'Adonia Vincent', customer: 'Budi Santoso', total: 56000, items: [{name: 'Rokok Sampoerna Mild', qty: 2, price: 28000}] },
            { id: 3, invoice: 'INV20250805001', date: '2025-08-05', kasir: 'Donny Kurniawan', customer: 'Umum', total: 11000, items: [{name: 'Chitato Sapi Panggang', qty: 1, price: 11000}] },
            { id: 4, invoice: 'INV20250804001', date: '2025-08-04', kasir: 'Adonia Vincent', customer: 'Ratna Hariningsih', total: 52000, items: [{name: 'Kertas HVS A4', qty: 1, price: 52000}] },
            { id: 5, invoice: 'INV20250803001', date: '2025-08-03', kasir: 'Donny Kurniawan', customer: 'Eko Prasetyo', total: 24000, items: [{name: 'Coca-Cola 1L', qty: 2, price: 12000}] },
            { id: 6, invoice: 'INV20250802001', date: '2025-08-02', kasir: 'Adonia Vincent', customer: 'Umum', total: 45000, items: [{name: 'Silverqueen 65gr', qty: 3, price: 15000}] },
            { id: 7, invoice: 'INV20250801001', date: '2025-08-01', kasir: 'Donny Kurniawan', customer: 'Fajar Nugroho', total: 70000, items: [{name: 'Minyak Goreng Sania 2L', qty: 2, price: 35000}] },
            { id: 8, invoice: 'INV20250730001', date: '2025-07-30', kasir: 'Adonia Vincent', customer: 'Umum', total: 32000, items: [{name: 'Gula Pasir Gulaku 1kg', qty: 2, price: 16000}] },
            { id: 9, invoice: 'INV20250729001', date: '2025-07-29', kasir: 'Donny Kurniawan', customer: 'Hendra Wijaya', total: 22000, items: [{name: 'Kecap Bango 500ml', qty: 1, price: 22000}] },
            { id: 10, invoice: 'INV20250728001', date: '2025-07-28', kasir: 'Adonia Vincent', customer: 'Umum', total: 12000, items: [{name: 'Sarden ABC', qty: 1, price: 12000}] },
            { id: 11, invoice: 'INV20250727001', date: '2025-07-27', kasir: 'Donny Kurniawan', customer: 'Citra Lestari', total: 9000, items: [{name: 'Sabun Mandi Lifebuoy', qty: 2, price: 4500}] }
        ];
        
        const detailTransaksiModal = new bootstrap.Modal(document.getElementById('detailTransaksiModal'));
        const receiptTemplate = document.getElementById('receipt-template');
        const penjualanTable = new DataTable('#penjualanTable', {
            data: transactionData,
            columns: [
                { "data": "invoice" }, { "data": "date" }, { "data": "kasir" }, { "data": "customer" },
                { "data": "total", "render": data => formatRupiah(data) },
                { "data": "id", "render": id => `<button class="btn btn-sm btn-outline-primary btn-detail" data-id="${id}"><i class="fas fa-eye"></i> Detail</button>`, "orderable": false }
            ]
        });

        var start = moment().subtract(29, 'days');
        var end = moment();
        function cb(start, end) { $('#daterange-filter span').html(start.format('D MMM YYYY') + ' - ' + end.format('D MMM YYYY')); }
        $('#daterange-filter').daterangepicker({ startDate: start, endDate: end, ranges: { 'Hari Ini': [moment(), moment()], 'Kemarin': [moment().subtract(1, 'days'), moment().subtract(1, 'days')], '7 Hari Terakhir': [moment().subtract(6, 'days'), moment()], '30 Hari Terakhir': [moment().subtract(29, 'days'), moment()], 'Bulan Ini': [moment().startOf('month'), moment().endOf('month')] } }, cb);
        cb(start, end);

        $('#penjualanTable tbody').on('click', '.btn-detail', function() {
            const id = $(this).data('id');
            const transaction = transactionData.find(t => t.id == id);
            $('#detailTransaksiModalLabel').text(`Detail Transaksi #${transaction.invoice}`);
            const clone = receiptTemplate.content.cloneNode(true);
            clone.querySelector('.invoice-id').textContent = transaction.invoice;
            clone.querySelector('.invoice-date').textContent = transaction.date;
            clone.querySelector('.invoice-kasir').textContent = transaction.kasir;
            clone.querySelector('.invoice-customer').textContent = transaction.customer;
            clone.querySelector('.invoice-total').textContent = formatRupiah(transaction.total);
            let itemsHTML = '';
            transaction.items.forEach(item => {
                itemsHTML += `<tr><td>${item.name}</td><td>${item.qty}</td><td>${formatRupiah(item.price)}</td><td>${formatRupiah(item.qty * item.price)}</td></tr>`;
            });
            clone.querySelector('.invoice-items').innerHTML = itemsHTML;
            $('#detail-content-wrapper').html(clone);
            detailTransaksiModal.show();
        });
    }

    // ===============================================
    // FUNGSI UNTUK HALAMAN LAPORAN (laporan.html)
    // ===============================================
    if (document.getElementById('laporanTable')) {
        let laporanData = [
            { invoice: 'INV20250806001', date: '2025-08-06', kasir: 'Donny Kurniawan', customer: 'Umum', total: 15500, laba: 4500 },
            { invoice: 'INV20250806002', date: '2025-08-06', kasir: 'Adonia Vincent', customer: 'Budi Santoso', total: 56000, laba: 12000 },
            { invoice: 'INV20250805001', date: '2025-08-05', kasir: 'Donny Kurniawan', customer: 'Umum', total: 11000, laba: 3000 },
            { invoice: 'INV20250804001', date: '2025-08-04', kasir: 'Adonia Vincent', customer: 'Ratna Hariningsih', total: 52000, laba: 15000 }
        ];

        const laporanTable = new DataTable('#laporanTable', {
            data: laporanData,
            columns: [
                { "data": "invoice" }, { "data": "date" }, { "data": "kasir" }, { "data": "customer" },
                { "data": "total", "render": data => formatRupiah(data) },
                { "data": "laba", "render": data => formatRupiah(data) }
            ]
        });

        // Inisialisasi DateRangePicker
        var start = moment().subtract(29, 'days');
        var end = moment();
        function cb(start, end) {
            $('#reportrange span').html(start.format('D MMM YYYY') + ' - ' + end.format('D MMM YYYY'));
            // Di aplikasi nyata, di sini akan memuat ulang data sesuai tanggal
            // Untuk sekarang, kita hanya mengubah tanggal yang ditampilkan
        }
        $('#reportrange').daterangepicker({ startDate: start, endDate: end, ranges: { 'Hari Ini': [moment(), moment()], 'Kemarin': [moment().subtract(1, 'days'), moment().subtract(1, 'days')], '7 Hari Terakhir': [moment().subtract(6, 'days'), moment()], '30 Hari Terakhir': [moment().subtract(29, 'days'), moment()], 'Bulan Ini': [moment().startOf('month'), moment().endOf('month')] } }, cb);
        cb(start, end);

        // Inisialisasi Grafik
        const laporanChartCtx = document.getElementById('laporanPenjualanChart');
        if (laporanChartCtx) {
            new Chart(laporanChartCtx, {
                type: 'line',
                data: {
                    labels: ['01/08', '02/08', '03/08', '04/08', '05/08', '06/08'],
                    datasets: [{
                        label: 'Pendapatan',
                        data: [0, 0, 0, 52000, 11000, 71500],
                        borderColor: '#4e73df',
                        backgroundColor: 'rgba(78, 115, 223, 0.05)',
                        fill: true,
                        tension: 0.3
                    }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }
    }

});