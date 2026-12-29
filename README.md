# NeuroHero

Deep-learning models that use EEG and clinical features to predict neurological recovery from coma after cardiac arrest, with a web app that returns a prediction for one patient's recordings.

> **Research prototype.** NeuroHero has not been deployed or validated as a clinical tool, and nothing in this repository is clinical guidance.

After cardiac arrest, clinicians have to judge whether a comatose patient will recover. That judgment is slow and hard to make consistently. NeuroHero asks whether quantitative EEG features, together with a few clinical variables, can support it.

The work was published as a first-author paper at the IEEE MIT Undergraduate Research Technology Conference ([IEEE Xplore](https://ieeexplore.ieee.org/document/10937579/)) and was a finalist project at the Regeneron International Science and Engineering Fair ([abstract](https://abstracts.societyforscience.org/Home/PrintPdf/24986)).

## What is in this repository

This is the showcase version of the project: the EEG path of the pipeline and the demo app. The paper covers the full study, including the ECG features and the evaluation.

| Path | Contents |
| --- | --- |
| `DataWrangling.ipynb` | Loads the recordings, headers and clinical files, and puts every patient's EEG into one channel order. |
| `EEG_PreProcessing.ipynb` | Signal processing, feature extraction, baseline models and the neural network. |
| `NeuroHero/predict_outcome.ipynb` | The same steps for a single patient, served by a small Flask endpoint. |
| `NeuroHero/modelWithoutNorm.h5` | The trained network (Keras 2.13, HDF5 format). |
| `NeuroHero/src/` | React app: sign-in, file selection, result and saved records. |

## Pipeline

1. **Standardize.** Reorder each recording to a fixed 10-20 channel order and drop one channel that was consistently noisy.
2. **Reduce.** Average the channels into five regions: frontal, parietal, occipital, left temporal and right temporal.
3. **Clean.** Resample to 100 Hz, normalize, take a fixed 10-second window, and band-pass from 1 to 49 Hz with a third-order Butterworth filter.
4. **Extract.** For each region, compute the mean, the standard deviation, and band power in the delta, theta, alpha, beta and gamma bands. That gives 35 EEG features.
5. **Combine.** Add five clinical variables: age, sex, time to return of spontaneous circulation, out-of-hospital arrest, and shockable rhythm. The model sees 40 inputs.
6. **Classify.** Predict a good or poor neurological outcome.

## Models

- **Baselines.** Logistic regression, linear discriminant analysis, k-nearest neighbors, a decision tree, naive Bayes and an SVM, compared with stratified 10-fold cross-validation.
- **Network.** A dense network, 40 → 500 → 500 → 250 → 1, with ReLU activations, dropout of 0.3 after each hidden layer and a sigmoid output. He-uniform initialization, Adam with a learning rate of 0.01, binary cross-entropy, and early stopping on validation loss.
- **Decision rule in the demo.** The app reports a poor outcome only when the predicted probability is above 0.85, and always shows the probability.

## Evaluation

The study is judged on ROC-AUC, PR-AUC, sensitivity and specificity rather than a single accuracy figure. Those numbers are in the paper and are not restated here.

The saved run in `EEG_PreProcessing.ipynb` uses 75 patients with a 15-patient test split. Read its printed metrics as a check that the pipeline runs, not as a result.

## Data

Recordings come from the I-CARE database, version 2.0. No recordings or clinical files are included in this repository. See [the dataset's page](https://physionet.org/content/i-care/) for its current access terms.

> Amorim E, Zheng W-L, Ghassemi MM, et al. The International Cardiac Arrest Research Consortium Electroencephalography Database. *Critical Care Medicine*, 2023. [doi:10.1097/CCM.0000000000006074](https://doi.org/10.1097/CCM.0000000000006074)

## Run it

You need Python 3.11, Node.js, and a local copy of the dataset.

```bash
pip install -r requirements.txt

# Folder with one sub-folder per patient, for the two research notebooks
export ICARE_TRAINING_DIR=/path/to/i-care/2.0/training
# One patient's folder, for the demo
export ICARE_PATIENT_DIR=$ICARE_TRAINING_DIR/0313

jupyter notebook
```

Research notebooks, in order:

1. `DataWrangling.ipynb` writes `CCIR_DF_Large.pkl`.
2. `EEG_PreProcessing.ipynb` reads that file, trains the models and saves `modelWithoutNorm.h5`.

Demo:

1. Run every cell of `NeuroHero/predict_outcome.ipynb`. The last cell starts the Flask service on port 5000.
2. Start the web app:

   ```bash
   cd NeuroHero
   npm install
   npm start
   ```

3. Open <http://localhost:3000>, create an account, and choose the patient's EEG `.mat` file, `.hea` header and clinical `.txt` file.

The web app sends the selected file names to the Flask service, which reads those files from `ICARE_PATIENT_DIR`. Sign-in uses Firebase Authentication, and each result is saved to Firestore with the label typed into the form, so do not type a real patient's name. The Firebase project config is in `NeuroHero/src/firebase.js`. To reach a service on another machine, set `REACT_APP_API_BASE_URL` in `NeuroHero/.env.local`.

## Limits

- A research prototype built on one public dataset. It has not been validated prospectively or on outside data.
- The model uses one 10-second window per patient. It does not use how the EEG changes over time.
- The upload form shows ECG inputs, but this version of the service reads only the EEG and clinical files.
- The saved model was trained with TensorFlow 2.13. Newer Keras versions may need the legacy HDF5 loader.
- The prediction service is a development server started from a notebook, not a deployable API.
