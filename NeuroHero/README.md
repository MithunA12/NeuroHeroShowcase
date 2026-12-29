# NeuroHero web app

The React front end for the NeuroHero demo. Setup, data and the prediction service are described in the [project README](../README.md).

```bash
npm install
npm start
```

The app opens at <http://localhost:3000> and expects the Flask service from `predict_outcome.ipynb` at `http://localhost:5000`. To use a different address, set `REACT_APP_API_BASE_URL` in `.env.local`.
