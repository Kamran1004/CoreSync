-- ============================================
-- CoreSync 内置食物库初始化数据
-- 约 60 种常见食物，覆盖主食、肉类、蔬菜、水果、零食等
-- ============================================

-- 主食类 (STAPLE)
INSERT IGNORE INTO food_items (name, category, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, is_custom, user_id) VALUES
('白米饭', '主食', 116, 2.6, 25.9, 0.3, false, NULL),
('糙米饭', '主食', 123, 2.7, 23.0, 1.0, false, NULL),
('馒头', '主食', 223, 7.0, 44.2, 1.1, false, NULL),
('全麦面包', '主食', 246, 8.5, 41.3, 3.4, false, NULL),
('白面包', '主食', 265, 7.6, 49.0, 3.2, false, NULL),
('面条（煮）', '主食', 110, 3.6, 22.0, 0.5, false, NULL),
('意大利面（煮）', '主食', 131, 5.0, 25.0, 1.1, false, NULL),
('红薯', '主食', 86, 1.6, 20.1, 0.1, false, NULL),
('玉米', '主食', 112, 4.0, 22.8, 1.2, false, NULL),
('燕麦片', '主食', 367, 13.5, 61.6, 6.7, false, NULL),
('小米粥', '主食', 46, 1.4, 8.4, 0.7, false, NULL),
('土豆', '主食', 81, 2.0, 17.5, 0.1, false, NULL);

-- 肉类/蛋类/豆制品 (PROTEIN)
INSERT IGNORE INTO food_items (name, category, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, is_custom, user_id) VALUES
('鸡胸肉', '肉类', 133, 31.0, 0.0, 1.2, false, NULL),
('鸡腿肉（去皮）', '肉类', 119, 20.0, 0.0, 4.0, false, NULL),
('猪瘦肉', '肉类', 143, 20.3, 1.5, 6.2, false, NULL),
('牛肉（瘦）', '肉类', 125, 21.3, 0.2, 4.0, false, NULL),
('牛排', '肉类', 188, 26.0, 0.0, 9.0, false, NULL),
('羊肉', '肉类', 203, 19.0, 0.0, 14.1, false, NULL),
('三文鱼', '肉类', 208, 20.4, 0.0, 13.4, false, NULL),
('虾仁', '肉类', 99, 20.3, 0.2, 1.7, false, NULL),
('鸡蛋（煮）', '肉类', 155, 12.6, 1.1, 10.6, false, NULL),
('鸡蛋白', '肉类', 52, 10.9, 0.7, 0.2, false, NULL),
('豆腐', '肉类', 76, 8.1, 1.9, 4.8, false, NULL),
('豆浆', '肉类', 33, 2.9, 1.3, 1.7, false, NULL);

-- 蔬菜类 (VEGETABLE)
INSERT IGNORE INTO food_items (name, category, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, is_custom, user_id) VALUES
('西兰花', '蔬菜', 34, 2.8, 6.6, 0.4, false, NULL),
('菠菜', '蔬菜', 23, 2.9, 3.6, 0.4, false, NULL),
('生菜', '蔬菜', 15, 1.4, 2.9, 0.2, false, NULL),
('黄瓜', '蔬菜', 16, 0.7, 2.9, 0.1, false, NULL),
('番茄', '蔬菜', 18, 0.9, 3.9, 0.2, false, NULL),
('胡萝卜', '蔬菜', 41, 0.9, 9.6, 0.2, false, NULL),
('白菜', '蔬菜', 13, 1.5, 2.2, 0.2, false, NULL),
('芹菜', '蔬菜', 14, 0.7, 3.0, 0.2, false, NULL),
('青椒', '蔬菜', 20, 0.9, 4.6, 0.2, false, NULL),
('蘑菇', '蔬菜', 22, 3.1, 3.3, 0.3, false, NULL);
INSERT IGNORE INTO food_items (name, category, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, is_custom, user_id) VALUES
('豆芽', '蔬菜', 18, 2.1, 2.7, 0.2, false, NULL);

-- 水果类 (FRUIT)
INSERT IGNORE INTO food_items (name, category, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, is_custom, user_id) VALUES
('苹果', '水果', 52, 0.3, 14.0, 0.2, false, NULL),
('香蕉', '水果', 89, 1.1, 22.8, 0.3, false, NULL),
('橙子', '水果', 47, 0.9, 11.8, 0.1, false, NULL),
('葡萄', '水果', 67, 0.7, 17.2, 0.2, false, NULL),
('西瓜', '水果', 30, 0.6, 7.6, 0.2, false, NULL),
('草莓', '水果', 32, 0.7, 7.7, 0.3, false, NULL),
('蓝莓', '水果', 57, 0.7, 14.5, 0.3, false, NULL),
('猕猴桃', '水果', 61, 1.1, 14.7, 0.5, false, NULL);

-- 零食/饮品 (SNACK)
INSERT IGNORE INTO food_items (name, category, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, is_custom, user_id) VALUES
('纯牛奶', '零食', 66, 3.2, 4.8, 3.8, false, NULL),
('酸奶（原味）', '零食', 61, 3.5, 7.0, 1.7, false, NULL),
('酸奶（希腊式）', '零食', 97, 9.0, 4.0, 5.0, false, NULL),
('蛋白粉（乳清）', '零食', 380, 75.0, 10.0, 4.0, false, NULL),
('坚果（混合）', '零食', 607, 20.0, 21.0, 54.0, false, NULL),
('黑巧克力（70%）', '零食', 598, 7.8, 46.0, 43.0, false, NULL),
('能量棒', '零食', 350, 15.0, 45.0, 12.0, false, NULL);

-- 油脂/调味 (OIL)
INSERT IGNORE INTO food_items (name, category, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, is_custom, user_id) VALUES
('橄榄油', '油脂', 884, 0.0, 0.0, 100.0, false, NULL),
('花生油', '油脂', 899, 0.0, 0.0, 99.9, false, NULL),
('黄油', '油脂', 717, 0.9, 0.1, 81.1, false, NULL),
('花生酱', '油脂', 588, 25.1, 20.0, 50.0, false, NULL);

-- ============================================
-- CoreSync 内置动作库初始化数据
-- ============================================

-- 胸部
INSERT IGNORE INTO exercises (name, body_part, is_custom, user_id) VALUES
('杠铃卧推', '胸部', false, NULL),
('哑铃卧推', '胸部', false, NULL),
('上斜哑铃卧推', '胸部', false, NULL),
('哑铃飞鸟', '胸部', false, NULL),
('龙门架夹胸', '胸部', false, NULL),
('俯卧撑', '胸部', false, NULL);

-- 背部
INSERT IGNORE INTO exercises (name, body_part, is_custom, user_id) VALUES
('引体向上', '背部', false, NULL),
('高位下拉', '背部', false, NULL),
('杠铃划船', '背部', false, NULL),
('哑铃单臂划船', '背部', false, NULL),
('坐姿划船', '背部', false, NULL),
('硬拉', '背部', false, NULL);

-- 肩部
INSERT IGNORE INTO exercises (name, body_part, is_custom, user_id) VALUES
('哑铃推举', '肩部', false, NULL),
('杠铃推举', '肩部', false, NULL),
('侧平举', '肩部', false, NULL),
('前平举', '肩部', false, NULL),
('俯身飞鸟', '肩部', false, NULL);

-- 腿部
INSERT IGNORE INTO exercises (name, body_part, is_custom, user_id) VALUES
('杠铃深蹲', '腿部', false, NULL),
('哑铃深蹲', '腿部', false, NULL),
('腿举', '腿部', false, NULL),
('罗马尼亚硬拉', '腿部', false, NULL),
('箭步蹲', '腿部', false, NULL),
('坐姿腿屈伸', '腿部', false, NULL),
('俯卧腿弯举', '腿部', false, NULL),
('提踵', '腿部', false, NULL);

-- 手臂
INSERT IGNORE INTO exercises (name, body_part, is_custom, user_id) VALUES
('杠铃弯举', '手臂', false, NULL),
('哑铃弯举', '手臂', false, NULL),
('锤式弯举', '手臂', false, NULL),
('窄距卧推', '手臂', false, NULL),
('绳索下压', '手臂', false, NULL),
('哑铃臂屈伸', '手臂', false, NULL);

-- 核心
INSERT IGNORE INTO exercises (name, body_part, is_custom, user_id) VALUES
('平板支撑', '核心', false, NULL),
('卷腹', '核心', false, NULL),
('仰卧起坐', '核心', false, NULL),
('俄罗斯转体', '核心', false, NULL),
('悬垂举腿', '核心', false, NULL);

-- 有氧
INSERT IGNORE INTO exercises (name, body_part, is_custom, user_id) VALUES
('跑步', '有氧', false, NULL),
('跳绳', '有氧', false, NULL),
('椭圆机', '有氧', false, NULL),
('划船机', '有氧', false, NULL),
('动感单车', '有氧', false, NULL);
