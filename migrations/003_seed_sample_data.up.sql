INSERT INTO categories (name, color) VALUES
('Work', '#3B82F6'),
('Personal', '#10B981'),
('Shopping', '#F59E0B')
ON CONFLICT (name) DO NOTHING;

INSERT INTO todos (title, description, completed, category_id, priority, due_date)
SELECT 'Complete coding challenge', 'Build full-stack todo app', false, c.id, 'high'::priority_enum, NOW() + INTERVAL '2 day'
FROM categories c WHERE c.name = 'Work'
UNION ALL
SELECT 'Buy groceries', 'Milk, eggs, fruits', false, c.id, 'medium'::priority_enum, NOW() + INTERVAL '1 day'
FROM categories c WHERE c.name = 'Shopping'
UNION ALL
SELECT 'Gym session', 'Leg day workout', true, c.id, 'low'::priority_enum, NOW() + INTERVAL '3 day'
FROM categories c WHERE c.name = 'Personal';

