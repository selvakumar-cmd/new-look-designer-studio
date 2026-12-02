# Free Multi-Device Database Setup (Supabase — ₹0, No Card Required)

Follow these 4 quick steps so enquiries submitted from **any customer's phone** appear live inside `/admin` on **your client's phone/laptop**:

1. **Create Free Project**:
   - Go to [supabase.com](https://supabase.com), sign in with GitHub/Google, and click **New Project**.
   - Name it `new-look-studio`, set a strong database password, choose **South Asia (Mumbai)** region, and click **Create new project**.

2. **Create the `enquiries` Table**:
   - In the left sidebar, open **SQL Editor → New Query**.
   - Copy and paste the contents of `supabase/schema.sql` and click **Run**.

3. **Copy Your Project Keys**:
   - Go to **Project Settings (gear icon) → Data API / API Keys**.
   - Copy:
     - **Project URL** (`https://xxxx.supabase.co`)
     - **anon / public** key

4. **Add Keys to `.env` (or Vercel/Netlify Environment Variables)**:
   - Duplicate `.env.example` as `.env` in the project root:
     ```env
     VITE_SUPABASE_URL=https://your-project-id.supabase.co
     VITE_SUPABASE_ANON_KEY=your-anon-key
     ```
   - Restart / rebuild (`npm run build`). Once active, `/admin` shows **"Cloud Sync: Live (Supabase)"**!
