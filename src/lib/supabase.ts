import { createClient } from '@supabase/supabase-js';


// Initialize database client
const supabaseUrl = 'https://wawhihqluxrmpslqusvi.databasepad.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6ImNmMTM3MjllLWY2OWMtNDkwYi04MTBmLTQ2YTA3Y2NjZTVkNyJ9.eyJwcm9qZWN0SWQiOiJ3YXdoaWhxbHV4cm1wc2xxdXN2aSIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzcxMTYzMzczLCJleHAiOjIwODY1MjMzNzMsImlzcyI6ImZhbW91cy5kYXRhYmFzZXBhZCIsImF1ZCI6ImZhbW91cy5jbGllbnRzIn0.mt8X1-ycgosBtHDxmvTmmOfmqnl5XExdVp9qtq--EYQ';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };