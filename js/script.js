document.addEventListener('DOMContentLoaded', () => {
    /* -------------------------------------------
       Sidebar Configuration & Segment Toggling 
       ------------------------------------------- */
    const segmentTabs = document.querySelectorAll('.segment-tab');
    const navMenus = document.querySelectorAll('.nav-menu');

    segmentTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all tabs
            segmentTabs.forEach(t => t.classList.remove('active'));
            // Add active class to clicked tab
            tab.classList.add('active');

            // Hide all nav menus
            navMenus.forEach(nav => {
                nav.classList.remove('active-nav');
                nav.style.display = 'none';
            });

            // Show targeted nav menu
            const targetId = tab.getAttribute('data-target');
            const targetNav = document.getElementById(targetId);
            if (targetNav) {
                targetNav.style.display = 'block';
                // Slight delay for animation to kick in
                setTimeout(() => targetNav.classList.add('active-nav'), 10);
            }
        });
    });

    /* -------------------------------------------
       Accordion Navigation Logic
       ------------------------------------------- */
    const navGroupTitles = document.querySelectorAll('.nav-group-title');

    navGroupTitles.forEach(title => {
        title.addEventListener('click', function () {
            const parentGroup = this.parentElement;

            // Optional: Close other open groups (Accordion behavior)
            // document.querySelectorAll('.nav-group.open').forEach(group => {
            //     if (group !== parentGroup) group.classList.remove('open');
            // });

            parentGroup.classList.toggle('open');
        });
    });

    /* -------------------------------------------
       View Routing / Tab Switching Logic
       ------------------------------------------- */
    const viewSections = document.querySelectorAll('.view-section');
    const pageTitle = document.getElementById('page-title');

    // Function to activate a view
    window.activateView = function (viewId, titleText) {
        // Hide all views
        viewSections.forEach(section => {
            section.classList.remove('active-view');
        });

        // Show target view or generic view if not explicitly defined
        const targetView = document.getElementById(viewId);
        if (targetView) {
            targetView.classList.add('active-view');
        } else {
            // Fallback to "under construction" view
            document.getElementById('generic-view').classList.add('active-view');
        }

        // Update Header Title
        if (titleText) {
            pageTitle.textContent = titleText;
        }
    };

    // Make activateItem available globally for inline onclick handlers if needed
    window.activateItem = function (element) {
        if (!element) return;

        // Remove active class from all nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });

        // Add active class to clicked item
        element.classList.add('active');

        // Determine view to open
        const targetViewId = element.getAttribute('data-view');
        const titleText = element.textContent.trim();

        // If data-view is present, use it, else generic fallback
        if (targetViewId) {
            activateView(targetViewId, titleText);
        } else {
            activateView('generic-view', titleText);
        }
    };

    // Attach click events to nav submenu items & direct nav items
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function (e) {
            // Prevent event bubbling if clicking an item inside a group
            e.stopPropagation();
            window.activateItem(this);
        });
    });

    /* -------------------------------------------
       Sidebar Toggle Logic for Mobile/Responsive
       ------------------------------------------- */
    const menuToggle = document.getElementById('menu-toggle');
    const sidebar = document.getElementById('sidebar');

    // Simple toggle for demonstration (In production, handle overlay and precise states)
    menuToggle.addEventListener('click', () => {
        if (sidebar.style.transform === 'translateX(-100%)') {
            sidebar.style.transform = 'translateX(0)';
            sidebar.style.width = '280px';
        } else {
            sidebar.style.transform = 'translateX(-100%)';
            sidebar.style.width = '0px';
        }
    });

    /* -------------------------------------------
       Quick Actions Click Simulation
       ------------------------------------------- */
    const quickBtns = document.querySelectorAll('.quick-btn');
    quickBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            const actionText = this.textContent.trim();
            // Optional visual feedback
            const originalHTML = this.innerHTML;
            this.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Processing...`;
            this.style.pointerEvents = 'none';

            setTimeout(() => {
                this.innerHTML = originalHTML;
                this.style.pointerEvents = 'auto';

                const viewId = this.getAttribute('data-view');
                if (viewId) {
                    activateView(viewId, actionText);
                } else {
                    // Show generic view as placeholder
                    activateView('generic-view', actionText);
                }

                // Deselect nav items manually
                document.querySelectorAll('.nav-item').forEach(item => {
                    item.classList.remove('active');
                });
            }, 600);
        });
    });

    /* -------------------------------------------
       Challan Sync Logic
       ------------------------------------------- */
    const challanInputs = document.querySelectorAll('.sync-input');

    challanInputs.forEach(input => {
        input.addEventListener('input', function () {
            const syncKey = this.getAttribute('data-sync');
            const newValue = this.value;

            // Sync all fields with same data-sync attribute
            if (syncKey && syncKey !== 'total') {
                const peers = document.querySelectorAll(`.sync-input[data-sync="${syncKey}"]`);
                peers.forEach(peer => {
                    if (peer !== this) {
                        peer.value = newValue;
                    }
                });
            }

            // Recalculate totals if it's a fee field
            if (['tuition', 'admission', 'exam', 'arrears'].includes(syncKey)) {
                calculateTotals();
            }
        });
    });

    function calculateTotals() {
        const copies = document.querySelectorAll('.challan-copy');
        copies.forEach(copy => {
            const tuition = parseFloat(copy.querySelector('[data-sync="tuition"]').value) || 0;
            const admission = parseFloat(copy.querySelector('[data-sync="admission"]').value) || 0;
            const exam = parseFloat(copy.querySelector('[data-sync="exam"]').value) || 0;
            const arrears = parseFloat(copy.querySelector('[data-sync="arrears"]').value) || 0;

            const total = tuition + admission + exam + arrears;
            copy.querySelector('[data-sync="total"]').value = total;
        });
    }

    /* -------------------------------------------
       Result Sheet Calculation Logic
       ------------------------------------------- */
    const resultTotalInputs = document.querySelectorAll('.tr-total');
    const resultObtInputs = document.querySelectorAll('.tr-obt');

    function calculateResult() {
        let grandTotal = 0;
        let obtTotal = 0;

        resultTotalInputs.forEach(input => {
            const val = parseFloat(input.value);
            if (!isNaN(val)) grandTotal += val;
        });

        resultObtInputs.forEach(input => {
            const val = parseFloat(input.value);
            if (!isNaN(val)) obtTotal += val;
        });

        document.getElementById('res-grand-total').value = grandTotal;
        document.getElementById('res-obt-total').value = obtTotal;

        if (grandTotal > 0) {
            const percentage = ((obtTotal / grandTotal) * 100).toFixed(1);
            document.getElementById('res-percentage').value = percentage + '%';
        } else {
            document.getElementById('res-percentage').value = '0%';
        }
    }

    resultTotalInputs.forEach(input => {
        input.addEventListener('input', calculateResult);
    });

    resultObtInputs.forEach(input => {
        input.addEventListener('input', calculateResult);
    });
});
