/**
 * مكتبة الرسوم البيانية المتقدمة لنظام مراقبة أولياء الأمور
 * تحتوي على جميع أنواع الرسوم البيانية والتصورات البصرية
 */

// ===== مدير الرسوم البيانية الرئيسي =====
const AdvancedChartManager = {
    // الألوان الافتراضية
    colors: {
        primary: '#4F46E5',
        success: '#10B981',
        warning: '#F59E0B',
        danger: '#EF4444',
        info: '#3B82F6',
        gray: '#6B7280'
    },

    // إعدادات الرسوم البيانية
    defaultOptions: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    usePointStyle: true,
                    padding: 20,
                    font: {
                        family: 'Cairo, Inter, sans-serif',
                        size: 12
                    }
                }
            },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                titleColor: '#ffffff',
                bodyColor: '#ffffff',
                borderColor: '#4F46E5',
                borderWidth: 1,
                cornerRadius: 8,
                displayColors: true,
                titleFont: {
                    family: 'Cairo, Inter, sans-serif',
                    size: 14,
                    weight: 'bold'
                },
                bodyFont: {
                    family: 'Cairo, Inter, sans-serif',
                    size: 12
                }
            }
        },
        scales: {
            x: {
                grid: {
                    color: '#E5E7EB',
                    borderColor: '#D1D5DB'
                },
                ticks: {
                    font: {
                        family: 'Cairo, Inter, sans-serif',
                        size: 11
                    },
                    color: '#6B7280'
                }
            },
            y: {
                grid: {
                    color: '#E5E7EB',
                    borderColor: '#D1D5DB'
                },
                ticks: {
                    font: {
                        family: 'Cairo, Inter, sans-serif',
                        size: 11
                    },
                    color: '#6B7280'
                }
            }
        }
    }
};

// ===== رسم بياني دائري للدرجات =====
const GradesPieChart = {
    create: (canvasId, data, options = {}) => {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        const chartData = {
            labels: data.map(item => item.label),
            datasets: [{
                data: data.map(item => item.value),
                backgroundColor: [
                    AdvancedChartManager.colors.success,
                    AdvancedChartManager.colors.info,
                    AdvancedChartManager.colors.warning,
                    AdvancedChartManager.colors.danger
                ],
                borderWidth: 3,
                borderColor: '#ffffff',
                hoverBorderWidth: 5,
                hoverBorderColor: '#ffffff'
            }]
        };

        const config = {
            type: 'doughnut',
            data: chartData,
            options: {
                ...AdvancedChartManager.defaultOptions,
                cutout: '60%',
                plugins: {
                    ...AdvancedChartManager.defaultOptions.plugins,
                    legend: {
                        ...AdvancedChartManager.defaultOptions.plugins.legend,
                        position: 'right'
                    }
                },
                animation: {
                    animateRotate: true,
                    animateScale: true,
                    duration: 1000,
                    easing: 'easeOutQuart'
                },
                ...options
            }
        };

        return new Chart(ctx, config);
    },

    // إنشاء رسم دائري مع نص في المنتصف
    createWithCenterText: (canvasId, data, centerText, options = {}) => {
        const chart = GradesPieChart.create(canvasId, data, options);
        
        if (chart) {
            // إضافة نص في المنتصف
            const originalDraw = chart.draw;
            chart.draw = function() {
                originalDraw.apply(this, arguments);
                
                const ctx = this.ctx;
                const width = this.width;
                const height = this.height;
                
                ctx.restore();
                ctx.font = 'bold 24px Cairo, Inter, sans-serif';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = '#1F2937';
                
                const text = centerText;
                const textX = Math.round((width - ctx.measureText(text).width) / 2);
                const textY = height / 2;
                
                ctx.fillText(text, textX, textY);
                ctx.save();
            };
        }
        
        return chart;
    }
};

// ===== رسم بياني خطي للتقدم =====
const ProgressLineChart = {
    create: (canvasId, data, options = {}) => {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        const chartData = {
            labels: data.labels,
            datasets: [{
                label: data.label || 'التقدم',
                data: data.values,
                borderColor: AdvancedChartManager.colors.primary,
                backgroundColor: 'rgba(79, 70, 229, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: AdvancedChartManager.colors.primary,
                pointBorderColor: '#ffffff',
                pointBorderWidth: 3,
                pointRadius: 6,
                pointHoverRadius: 8,
                pointHoverBackgroundColor: AdvancedChartManager.colors.primary,
                pointHoverBorderColor: '#ffffff',
                pointHoverBorderWidth: 3
            }]
        };

        const config = {
            type: 'line',
            data: chartData,
            options: {
                ...AdvancedChartManager.defaultOptions,
                plugins: {
                    ...AdvancedChartManager.defaultOptions.plugins,
                    legend: {
                        display: false
                    }
                },
                scales: {
                    ...AdvancedChartManager.defaultOptions.scales,
                    y: {
                        ...AdvancedChartManager.defaultOptions.scales.y,
                        beginAtZero: true,
                        max: 100
                    }
                },
                animation: {
                    duration: 2000,
                    easing: 'easeOutQuart'
                },
                ...options
            }
        };

        return new Chart(ctx, config);
    },

    // إنشاء رسم بياني متعدد الخطوط
    createMultiLine: (canvasId, datasets, labels, options = {}) => {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        const colors = [
            AdvancedChartManager.colors.primary,
            AdvancedChartManager.colors.success,
            AdvancedChartManager.colors.warning,
            AdvancedChartManager.colors.info
        ];

        const chartData = {
            labels: labels,
            datasets: datasets.map((dataset, index) => ({
                label: dataset.label,
                data: dataset.values,
                borderColor: colors[index % colors.length],
                backgroundColor: colors[index % colors.length] + '20',
                borderWidth: 3,
                fill: false,
                tension: 0.4,
                pointBackgroundColor: colors[index % colors.length],
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            }))
        };

        const config = {
            type: 'line',
            data: chartData,
            options: {
                ...AdvancedChartManager.defaultOptions,
                animation: {
                    duration: 2000,
                    easing: 'easeOutQuart'
                },
                ...options
            }
        };

        return new Chart(ctx, config);
    }
};

// ===== رسم بياني عمودي للمقارنات =====
const ComparisonBarChart = {
    create: (canvasId, data, options = {}) => {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        const chartData = {
            labels: data.labels,
            datasets: [{
                label: data.label || 'البيانات',
                data: data.values,
                backgroundColor: data.values.map(value => {
                    if (value >= 90) return AdvancedChartManager.colors.success;
                    if (value >= 80) return AdvancedChartManager.colors.info;
                    if (value >= 70) return AdvancedChartManager.colors.warning;
                    return AdvancedChartManager.colors.danger;
                }),
                borderColor: data.values.map(value => {
                    if (value >= 90) return AdvancedChartManager.colors.success;
                    if (value >= 80) return AdvancedChartManager.colors.info;
                    if (value >= 70) return AdvancedChartManager.colors.warning;
                    return AdvancedChartManager.colors.danger;
                }),
                borderWidth: 2,
                borderRadius: 8,
                borderSkipped: false
            }]
        };

        const config = {
            type: 'bar',
            data: chartData,
            options: {
                ...AdvancedChartManager.defaultOptions,
                plugins: {
                    ...AdvancedChartManager.defaultOptions.plugins,
                    legend: {
                        display: false
                    }
                },
                scales: {
                    ...AdvancedChartManager.defaultOptions.scales,
                    y: {
                        ...AdvancedChartManager.defaultOptions.scales.y,
                        beginAtZero: true,
                        max: 100
                    }
                },
                animation: {
                    duration: 1500,
                    easing: 'easeOutBounce'
                },
                ...options
            }
        };

        return new Chart(ctx, config);
    },

    // إنشاء رسم بياني عمودي مجمع
    createGrouped: (canvasId, datasets, labels, options = {}) => {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        const colors = [
            AdvancedChartManager.colors.primary,
            AdvancedChartManager.colors.success,
            AdvancedChartManager.colors.warning,
            AdvancedChartManager.colors.info
        ];

        const chartData = {
            labels: labels,
            datasets: datasets.map((dataset, index) => ({
                label: dataset.label,
                data: dataset.values,
                backgroundColor: colors[index % colors.length],
                borderColor: colors[index % colors.length],
                borderWidth: 2,
                borderRadius: 6,
                borderSkipped: false
            }))
        };

        const config = {
            type: 'bar',
            data: chartData,
            options: {
                ...AdvancedChartManager.defaultOptions,
                animation: {
                    duration: 1500,
                    easing: 'easeOutBounce'
                },
                ...options
            }
        };

        return new Chart(ctx, config);
    }
};

// ===== رسم بياني مساحي للاتجاهات =====
const TrendAreaChart = {
    create: (canvasId, data, options = {}) => {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        const gradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, 'rgba(79, 70, 229, 0.3)');
        gradient.addColorStop(1, 'rgba(79, 70, 229, 0.05)');

        const chartData = {
            labels: data.labels,
            datasets: [{
                label: data.label || 'الاتجاه',
                data: data.values,
                borderColor: AdvancedChartManager.colors.primary,
                backgroundColor: gradient,
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: AdvancedChartManager.colors.primary,
                pointBorderColor: '#ffffff',
                pointBorderWidth: 3,
                pointRadius: 0,
                pointHoverRadius: 8,
                pointHoverBackgroundColor: AdvancedChartManager.colors.primary,
                pointHoverBorderColor: '#ffffff',
                pointHoverBorderWidth: 3
            }]
        };

        const config = {
            type: 'line',
            data: chartData,
            options: {
                ...AdvancedChartManager.defaultOptions,
                plugins: {
                    ...AdvancedChartManager.defaultOptions.plugins,
                    legend: {
                        display: false
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                animation: {
                    duration: 2000,
                    easing: 'easeOutQuart'
                },
                ...options
            }
        };

        return new Chart(ctx, config);
    }
};

// ===== رسم بياني شعاعي للمهارات =====
const SkillsRadarChart = {
    create: (canvasId, data, options = {}) => {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        const chartData = {
            labels: data.labels,
            datasets: [{
                label: data.label || 'المهارات',
                data: data.values,
                borderColor: AdvancedChartManager.colors.primary,
                backgroundColor: 'rgba(79, 70, 229, 0.2)',
                borderWidth: 3,
                pointBackgroundColor: AdvancedChartManager.colors.primary,
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 6,
                pointHoverRadius: 8
            }]
        };

        const config = {
            type: 'radar',
            data: chartData,
            options: {
                ...AdvancedChartManager.defaultOptions,
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 100,
                        grid: {
                            color: '#E5E7EB'
                        },
                        angleLines: {
                            color: '#D1D5DB'
                        },
                        pointLabels: {
                            font: {
                                family: 'Cairo, Inter, sans-serif',
                                size: 12
                            },
                            color: '#6B7280'
                        },
                        ticks: {
                            display: false
                        }
                    }
                },
                plugins: {
                    ...AdvancedChartManager.defaultOptions.plugins,
                    legend: {
                        display: false
                    }
                },
                animation: {
                    duration: 1500,
                    easing: 'easeOutQuart'
                },
                ...options
            }
        };

        return new Chart(ctx, config);
    }
};

// ===== مؤشر التقدم الدائري =====
const CircularProgressIndicator = {
    create: (containerId, value, maxValue = 100, options = {}) => {
        const container = document.getElementById(containerId);
        if (!container) return null;

        const percentage = (value / maxValue) * 100;
        const color = options.color || AdvancedChartManager.colors.primary;
        const size = options.size || 120;
        const strokeWidth = options.strokeWidth || 8;
        
        const radius = (size - strokeWidth) / 2;
        const circumference = 2 * Math.PI * radius;
        const offset = circumference - (percentage / 100) * circumference;

        container.innerHTML = `
            <div class="circular-progress" style="width: ${size}px; height: ${size}px;">
                <svg width="${size}" height="${size}">
                    <circle
                        class="progress-bg"
                        cx="${size / 2}"
                        cy="${size / 2}"
                        r="${radius}"
                        stroke="#E5E7EB"
                        stroke-width="${strokeWidth}"
                        fill="none"
                    />
                    <circle
                        class="progress-bar"
                        cx="${size / 2}"
                        cy="${size / 2}"
                        r="${radius}"
                        stroke="${color}"
                        stroke-width="${strokeWidth}"
                        fill="none"
                        stroke-linecap="round"
                        stroke-dasharray="${circumference}"
                        stroke-dashoffset="${circumference}"
                        transform="rotate(-90 ${size / 2} ${size / 2})"
                        style="transition: stroke-dashoffset 1s ease-in-out;"
                    />
                </svg>
                <div class="progress-text">
                    <span class="progress-value">${Math.round(percentage)}</span>%
                </div>
            </div>
        `;

        // تحريك التقدم
        setTimeout(() => {
            const progressBar = container.querySelector('.progress-bar');
            if (progressBar) {
                progressBar.style.strokeDashoffset = offset;
            }
        }, 100);

        return {
            update: (newValue) => {
                const newPercentage = (newValue / maxValue) * 100;
                const newOffset = circumference - (newPercentage / 100) * circumference;
                
                const progressBar = container.querySelector('.progress-bar');
                const progressValue = container.querySelector('.progress-value');
                
                if (progressBar && progressValue) {
                    progressBar.style.strokeDashoffset = newOffset;
                    progressValue.textContent = Math.round(newPercentage);
                }
            }
        };
    }
};

// ===== مخطط الحرارة للحضور =====
const AttendanceHeatmap = {
    create: (containerId, data, options = {}) => {
        const container = document.getElementById(containerId);
        if (!container) return null;

        const cellSize = options.cellSize || 15;
        const gap = options.gap || 2;
        const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
                       'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
        
        let html = '<div class="heatmap-container">';
        
        // إنشاء الشبكة
        data.forEach((month, monthIndex) => {
            html += `<div class="heatmap-month">`;
            html += `<h6 class="heatmap-month-title">${months[monthIndex]}</h6>`;
            html += `<div class="heatmap-grid">`;
            
            month.days.forEach((day, dayIndex) => {
                const intensity = day.attendance / 100;
                const color = this.getHeatmapColor(intensity);
                
                html += `
                    <div 
                        class="heatmap-cell" 
                        style="
                            width: ${cellSize}px; 
                            height: ${cellSize}px; 
                            background-color: ${color};
                            margin: ${gap}px;
                        "
                        title="اليوم ${dayIndex + 1}: ${day.attendance}% حضور"
                    ></div>
                `;
            });
            
            html += `</div></div>`;
        });
        
        html += '</div>';
        container.innerHTML = html;

        // إضافة الأنماط
        this.addHeatmapStyles();
    },

    getHeatmapColor: (intensity) => {
        const colors = [
            '#F3F4F6',  // 0%
            '#DBEAFE',  // 25%
            '#93C5FD',  // 50%
            '#3B82F6',  // 75%
            '#1E40AF'   // 100%
        ];
        
        const index = Math.floor(intensity * (colors.length - 1));
        return colors[Math.min(index, colors.length - 1)];
    },

    addHeatmapStyles: () => {
        if (!document.getElementById('heatmap-styles')) {
            const styles = document.createElement('style');
            styles.id = 'heatmap-styles';
            styles.textContent = `
                .heatmap-container {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 20px;
                    padding: 20px;
                }
                .heatmap-month {
                    text-align: center;
                }
                .heatmap-month-title {
                    font-size: 0.875rem;
                    font-weight: 600;
                    color: #374151;
                    margin-bottom: 10px;
                }
                .heatmap-grid {
                    display: grid;
                    grid-template-columns: repeat(7, 1fr);
                    gap: 2px;
                }
                .heatmap-cell {
                    border-radius: 3px;
                    cursor: pointer;
                    transition: transform 0.2s ease;
                }
                .heatmap-cell:hover {
                    transform: scale(1.2);
                    z-index: 10;
                    position: relative;
                }
            `;
            document.head.appendChild(styles);
        }
    }
};

// ===== تصدير المكتبات =====
window.AdvancedChartManager = AdvancedChartManager;
window.GradesPieChart = GradesPieChart;
window.ProgressLineChart = ProgressLineChart;
window.ComparisonBarChart = ComparisonBarChart;
window.TrendAreaChart = TrendAreaChart;
window.SkillsRadarChart = SkillsRadarChart;
window.CircularProgressIndicator = CircularProgressIndicator;
window.AttendanceHeatmap = AttendanceHeatmap;

// ===== تهيئة الرسوم البيانية عند تحميل الصفحة =====
document.addEventListener('DOMContentLoaded', () => {
    // البحث عن الرسوم البيانية وتهيئتها تلقائياً
    const chartElements = document.querySelectorAll('[data-chart]');
    
    chartElements.forEach(element => {
        const chartType = element.dataset.chart;
        const chartData = JSON.parse(element.dataset.chartData || '{}');
        const chartOptions = JSON.parse(element.dataset.chartOptions || '{}');
        
        switch (chartType) {
            case 'pie':
                GradesPieChart.create(element.id, chartData, chartOptions);
                break;
            case 'line':
                ProgressLineChart.create(element.id, chartData, chartOptions);
                break;
            case 'bar':
                ComparisonBarChart.create(element.id, chartData, chartOptions);
                break;
            case 'area':
                TrendAreaChart.create(element.id, chartData, chartOptions);
                break;
            case 'radar':
                SkillsRadarChart.create(element.id, chartData, chartOptions);
                break;
            case 'circular-progress':
                CircularProgressIndicator.create(element.id, chartData.value, chartData.max, chartOptions);
                break;
            case 'heatmap':
                AttendanceHeatmap.create(element.id, chartData, chartOptions);
                break;
        }
    });
});

