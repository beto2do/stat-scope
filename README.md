# Stat Scope

Stat Scope is a small population-data explorer. It includes a Mexico population
trend, a USA and Mexico population comparison by sex, and an embedded Data
Commons chart. Use the navigation bar to move between the charts; the About page
briefly describes how they work.

## Run locally

1. Install dependencies with `npm install`.
2. Set up a local `.env` file with your Data Commons API endpoint and key:

   ```env
   endPoint=https://api.datacommons.org/v2/
   apiKey=YOUR_DATA_COMMONS_API_KEY
   ```

   Keep your API key private; do not commit `.env`.
3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).
