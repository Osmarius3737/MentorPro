-- Add lesson_order column to lessons table if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'lessons' AND column_name = 'lesson_order'
    ) THEN
        ALTER TABLE lessons ADD COLUMN lesson_order INTEGER NOT NULL DEFAULT 0;
        
        -- Update existing lessons with sequential order within each course
        WITH lesson_order_cte AS (
            SELECT id, ROW_NUMBER() OVER (PARTITION BY course_id ORDER BY created_at) - 1 as new_order
            FROM lessons
        )
        UPDATE lessons 
        SET lesson_order = lesson_order_cte.new_order
        FROM lesson_order_cte
        WHERE lessons.id = lesson_order_cte.id;
        
        RAISE NOTICE 'Added lesson_order column and updated existing lessons';
    ELSE
        RAISE NOTICE 'lesson_order column already exists';
    END IF;
END
$$;