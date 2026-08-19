import { MedicalDictionaryItem, AnatomySystem, Medication, Appointment, MedicalDocumentAnalysis } from '../types';

export const INITIAL_MEDICATIONS: Medication[] = [
  {
    id: 'med-1',
    name: 'Lisinopril',
    genericName: 'Lisinopril (ACE Inhibitor)',
    dosage: '10 mg',
    frequency: 'Once daily',
    timeOfDay: ['Morning'],
    purpose: 'Blood pressure management & kidney protection',
    prescribingDoctor: 'Dr. Sarah Jenkins (Cardiologist)',
    refillDate: '2026-09-15',
    specialInstructions: 'Take with or without food. Avoid potassium salt substitutes without consulting your doctor.',
    active: true,
    takenToday: true,
  },
  {
    id: 'med-2',
    name: 'Metformin',
    genericName: 'Metformin HCl',
    dosage: '500 mg',
    frequency: 'Twice daily',
    timeOfDay: ['Morning', 'Evening'],
    purpose: 'Type 2 Diabetes glucose control',
    prescribingDoctor: 'Dr. Robert Chen (Primary Care)',
    refillDate: '2026-09-01',
    specialInstructions: 'Take with meals to reduce upset stomach. Stay well hydrated.',
    active: true,
    takenToday: false,
  },
  {
    id: 'med-3',
    name: 'Atorvastatin',
    genericName: 'Lipitor (Statin)',
    dosage: '20 mg',
    frequency: 'Once daily',
    timeOfDay: ['Bedtime'],
    purpose: 'Cholesterol management & cardiovascular risk reduction',
    prescribingDoctor: 'Dr. Sarah Jenkins (Cardiologist)',
    refillDate: '2026-09-28',
    specialInstructions: 'Take in the evening. Avoid excessive grapefruit juice consumption.',
    active: true,
    takenToday: false,
  },
  {
    id: 'med-4',
    name: 'Vitamin D3 (Cholecalciferol)',
    genericName: 'Cholecalciferol',
    dosage: '2,000 IU',
    frequency: 'Once daily',
    timeOfDay: ['Morning'],
    purpose: 'Bone health and immune support',
    prescribingDoctor: 'Dr. Robert Chen (Primary Care)',
    refillDate: '2026-10-10',
    specialInstructions: 'Best absorbed when taken with a meal containing healthy fats.',
    active: true,
    takenToday: true,
  },
];

export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-1',
    doctorName: 'Dr. Sarah Jenkins',
    specialty: 'Cardiology',
    clinicOrHospital: 'Metro Health Heart & Vascular Pavilion, Suite 410',
    date: '2026-08-27',
    time: '10:30 AM',
    reasonForVisit: '6-Month Blood Pressure & Statin Therapy Follow-up',
    status: 'upcoming',
    preparedQuestions: [
      'Are my current blood pressure readings (averaging 128/82) within the target range for my age?',
      'Should we recheck my liver enzymes and lipid panel after being on Atorvastatin for 6 months?',
      'Is there any concern with slight muscle stiffness in the mornings?',
      'Can you review my home blood pressure log before adjusting any medication dosage?',
    ],
    visitNotes: 'Bring home BP log from past 3 weeks and current medication list.',
  },
  {
    id: 'apt-2',
    doctorName: 'Dr. Robert Chen',
    specialty: 'Internal Medicine / Primary Care',
    clinicOrHospital: 'Oakridge Community Medical Center, Room 204',
    date: '2026-09-12',
    time: '02:15 PM',
    reasonForVisit: 'Annual Wellness Exam & Routine Diabetes A1c Check',
    status: 'upcoming',
    preparedQuestions: [
      'What was my latest HbA1c result, and is my current Metformin dose still optimal?',
      'Are there any seasonal immunizations (e.g. Flu, Updated Booster) recommended today?',
      'Do I need an updated referral for an annual diabetic retinal eye exam?',
    ],
  },
  {
    id: 'apt-3',
    doctorName: 'Dr. Elena Vasquez',
    specialty: 'Ophthalmology',
    clinicOrHospital: 'City Eye Specialists Clinic',
    date: '2026-07-14',
    time: '09:00 AM',
    reasonForVisit: 'Routine Diabetic Retinopathy Screening',
    status: 'completed',
    preparedQuestions: ['Is there any evidence of early microvascular damage in either eye?'],
    visitNotes: 'Dilated fundus exam was clear. No diabetic retinopathy or macular edema detected. Routine recheck scheduled in 12 months.',
    followUpActions: ['Schedule annual follow-up in July 2027', 'Maintain target blood glucose control'],
  },
];

export const SAMPLE_DOCUMENTS = [
  {
    id: 'sample-cmp',
    title: 'Comprehensive Metabolic Panel (CMP) & Lipid Profile',
    type: 'Laboratory Report',
    date: '2026-08-10',
    text: `LABORATORY REPORT - METRO DIAGNOSTIC SERVICES
Patient: John Doe | Age: 54 | Sex: Male
Collection Date: 2026-08-10 07:45 AM | Status: FINAL

TEST NAME               RESULT      UNIT      REFERENCE RANGE     FLAG
----------------------------------------------------------------------
Glucose (Fasting)       118         mg/dL     70 - 99             HIGH
Hemoglobin A1c          6.4         %         4.0 - 5.6           HIGH (Pre-diabetes/Early T2D range)
BUN                     18          mg/dL     7 - 20              NORMAL
Creatinine              1.02        mg/dL     0.70 - 1.30         NORMAL
eGFR                    88          mL/min    > 60                NORMAL
Sodium                  140         mmol/L    136 - 145           NORMAL
Potassium               4.3         mmol/L    3.5 - 5.1           NORMAL
Chloride                102         mmol/L    98 - 107            NORMAL
Carbon Dioxide (CO2)    26          mmol/L    22 - 29             NORMAL
Calcium                 9.4         mg/dL     8.6 - 10.2          NORMAL
Total Protein           7.1         g/dL      6.3 - 8.2           NORMAL
Albumin                 4.4         g/dL      3.8 - 5.0           NORMAL
Bilirubin, Total        0.7         mg/dL     0.2 - 1.2           NORMAL
Alkaline Phosphatase    68          U/L       44 - 121            NORMAL
ALT (SGPT)              32          U/L       9 - 46              NORMAL
AST (SGOT)              28          U/L       10 - 40             NORMAL

LIPID PANEL:
Cholesterol, Total      210         mg/dL     < 200               HIGH
Triglycerides           165         mg/dL     < 150               HIGH
HDL Cholesterol         44          mg/dL     > 40                NORMAL
LDL Cholesterol (calc)  133         mg/dL     < 100               HIGH
Non-HDL Cholesterol     166         mg/dL     < 130               HIGH

CLINICAL COMMENT: Mild fasting hyperglycemia and elevated HbA1c (6.4%) consistent with prediabetes/glycemic dysregulation. Mild mixed dyslipidemia with elevated LDL and triglycerides. Kidney function (eGFR 88) and liver transaminases (ALT/AST) are preserved within normal limits.`,
  },
  {
    id: 'sample-mri',
    title: 'Lumbar Spine MRI with Clinical Correlation',
    type: 'Radiology Report',
    date: '2026-07-22',
    text: `DEPARTMENT OF RADIOLOGY - MRI REPORT
Examination: MRI LUMBAR SPINE WITHOUT CONTRAST
Clinical Indication: 48-year-old male with 6 weeks of lower back pain radiating down left lateral thigh and calf with mild paresthesias. Conservative therapy with NSAIDs has provided minimal relief.

FINDINGS:
Vertebral body heights and alignment are normal. No compression fractures or aggressive osseous lesions. Marrow signal intensity is unremarkable.

L1-L2 & L2-L3: Discs are well-hydrated. No focal herniation or canal stenosis.
L3-L4: Mild broad-based disc bulge without significant central canal or neural foraminal narrowing.
L4-L5: Moderate disc desiccation and disc height loss. Diffuse disc bulge with a 3.5 mm left posterolateral focal disc protrusion. Moderate left neural foraminal narrowing with probable contact/mild abutment of the exiting left L4 nerve root. Central canal remains patent with mild indentation of the anterior thecal sac.
L5-S1: Mild bilateral facet arthropathy. No significant disc protrusion or neuroforaminal compromise.
Conus medullaris terminates normally at the L1-L2 level.

IMPRESSION:
1. L4-L5 left posterolateral disc protrusion resulting in moderate left neural foraminal narrowing and probable abutment of the left exiting L4 nerve root, corresponding well with patient's left lower extremity radicular symptoms.
2. Mild multi-level degenerative disc disease and lumbar spondylosis as detailed.
3. No critical central spinal stenosis or cauda equina compression noted.`,
  },
  {
    id: 'sample-discharge',
    title: 'Hospital Discharge Summary - Community-Acquired Pneumonia',
    type: 'Discharge Summary',
    date: '2026-06-30',
    text: `HOSPITAL DISCHARGE SUMMARY
Patient: Jane Wilson | Age: 67 | Admission: 2026-06-26 | Discharge: 2026-06-30
Attending Physician: Dr. Marcus Vance, MD (Pulmonary & Critical Care)

PRIMARY DIAGNOSIS: Community-Acquired Pneumonia (Right Middle Lobe), Resolved.
SECONDARY DIAGNOSES: Mild Hypoxemia (resolved), Essential Hypertension.

HOSPITAL COURSE:
Patient presented with 4 days of worsening productive cough with purulent sputum, fever to 102.1 F, pleuritic right-sided chest discomfort, and mild dyspnea on exertion. Chest radiography on admission demonstrated right middle lobe alveolar consolidation. Patient was admitted and treated with intravenous Ceftriaxone and oral Azithromycin with supplemental oxygen via nasal cannula (2L/min).
Patient defervesced by hospital day 2. Oxygen saturations improved to 96% on ambient room air. Blood cultures remained negative at 48 hours. Transitioned to oral Levofloxacin 500mg daily on day 3 with excellent tolerance. At discharge, vital signs are stable, respiratory effort is unlabored, and lung auscultation demonstrates resolving rhonchi without wheezing.

DISCHARGE MEDICATIONS:
1. Levofloxacin 500 mg PO once daily - Complete remaining 3 days of therapy (through 2026-07-03).
2. Amlodipine 5 mg PO once daily (Resume chronic home hypertension medication).
3. Albuterol HFA Inhaler 90 mcg - 1 to 2 puffs every 4 to 6 hours as needed for bronchospasm or dyspnea.

FOLLOW-UP INSTRUCTIONS:
- Follow up with PCP Dr. Chen in 7 to 10 days.
- Repeat outpatient chest X-ray in 6 weeks to document complete radiographic clearance.
- Return to Emergency Department immediately if experiencing fever > 101.5 F, sudden shortness of breath, chest pain, or hemoptysis.`,
  },
];

export const MEDICAL_DICTIONARY: MedicalDictionaryItem[] = [
  {
    id: 'dict-1',
    term: 'Hypertension',
    category: 'Cardiology',
    pronunciationGuide: 'hy-per-TEN-shun',
    simpleDefinition: 'Consistently high blood pressure against the walls of your blood vessels, making the heart work harder.',
    clinicalDetail: 'Defined as a resting blood pressure persistently ≥ 130/80 mmHg (ACC/AHA 2017 guidelines). Major modifiable risk factor for stroke, myocardial infarction, heart failure, and chronic kidney disease.',
    commonExamplesOrRelated: ['Systolic pressure', 'Diastolic pressure', 'ACE inhibitors', 'Lifestyle modification'],
  },
  {
    id: 'dict-2',
    term: 'Hemoglobin A1c (HbA1c)',
    category: 'Laboratory',
    pronunciationGuide: 'HEE-muh-gloh-bin A-one-C',
    simpleDefinition: 'A simple blood test that reveals your average blood sugar levels over the past 2 to 3 months.',
    clinicalDetail: 'Measures the percentage of glycated hemoglobin in red blood cells. Normal: < 5.7%, Prediabetes: 5.7% - 6.4%, Diabetes: ≥ 6.5%. Unaffected by short-term daily dietary fluctuations.',
    commonExamplesOrRelated: ['Glucose tolerance', 'Fasting plasma glucose', 'Insulin resistance', 'Glycemic control'],
  },
  {
    id: 'dict-3',
    term: 'Estimated Glomerular Filtration Rate (eGFR)',
    category: 'Laboratory',
    pronunciationGuide: 'e-G-F-R',
    simpleDefinition: 'A key lab number that estimates how efficiently your kidneys are filtering waste and toxins from your blood.',
    clinicalDetail: 'Calculated from serum creatinine, age, and sex (CKD-EPI equation). Normal eGFR is typically > 90 mL/min/1.73m². Values < 60 mL/min for 3+ months indicate chronic kidney disease.',
    commonExamplesOrRelated: ['Serum Creatinine', 'BUN', 'Renal function', 'Nephrology'],
  },
  {
    id: 'dict-4',
    term: 'Atherosclerosis',
    category: 'Cardiology',
    pronunciationGuide: 'ath-uh-roh-skluh-ROH-sis',
    simpleDefinition: 'The buildup of fats, cholesterol, and other substances (plaque) in and on the artery walls, restricting healthy blood flow.',
    clinicalDetail: 'Chronic inflammatory process initiated by endothelial injury and oxidized LDL accumulation. Leads to arterial luminal narrowing, ischemia, and potential plaque rupture with thrombosis.',
    commonExamplesOrRelated: ['Coronary artery disease', 'Plaque', 'Statins', 'Angiography'],
  },
  {
    id: 'dict-5',
    term: 'Radiculopathy',
    category: 'Neurology',
    pronunciationGuide: 'ruh-dik-yoo-LOP-uh-thee',
    simpleDefinition: 'A pinched or irritated nerve in the spine causing pain, numbness, tingling, or weakness radiating into an arm or leg.',
    clinicalDetail: 'Neurological condition caused by mechanical nerve root compression or chemical irritation, most commonly secondary to disc herniation or spinal stenosis (e.g., L4, L5, S1 roots).',
    commonExamplesOrRelated: ['Sciatica', 'Disc herniation', 'Spinal stenosis', 'Dermatome'],
  },
  {
    id: 'dict-6',
    term: 'Troponin',
    category: 'Laboratory',
    pronunciationGuide: 'troh-POH-nin',
    simpleDefinition: 'A heart muscle protein released into the bloodstream when heart tissue experiences damage or oxygen deprivation.',
    clinicalDetail: 'High-sensitivity Cardiac Troponin (hs-cTnI or hs-cTnT) is the primary biomarker for diagnosing acute myocardial infarction (heart attack) and assessing myocardial necrosis.',
    commonExamplesOrRelated: ['Heart attack (Myocardial Infarction)', 'ECG / EKG', 'CK-MB', 'Angina'],
  },
  {
    id: 'dict-7',
    term: 'Gastroesophageal Reflux Disease (GERD)',
    category: 'Gastroenterology',
    pronunciationGuide: 'JURD / gas-troh-ee-sof-uh-JEE-ul',
    simpleDefinition: 'A chronic digestive condition where stomach acid frequently flows back into the tube connecting your mouth and stomach (esophagus).',
    clinicalDetail: 'Caused by transient lower esophageal sphincter (LES) relaxations, hiatal hernia, or impaired esophageal motility. Chronic acid exposure can cause esophagitis or Barrett esophagus.',
    commonExamplesOrRelated: ['Heartburn', 'Proton Pump Inhibitors (PPIs)', 'Acid regurgitation', 'Endoscopy'],
  },
  {
    id: 'dict-8',
    term: 'Statins (HMG-CoA Reductase Inhibitors)',
    category: 'Pharmacology',
    pronunciationGuide: 'STAT-inz',
    simpleDefinition: 'Medications that help lower LDL ("bad") cholesterol in the blood and stabilize artery plaque to reduce cardiovascular risk.',
    clinicalDetail: 'Competitively inhibit HMG-CoA reductase, the rate-limiting enzyme in hepatic cholesterol synthesis. Examples include Atorvastatin, Rosuvastatin, and Simvastatin.',
    commonExamplesOrRelated: ['Lipid panel', 'LDL', 'Myalgia', 'Cardiovascular primary/secondary prevention'],
  },
  {
    id: 'dict-9',
    term: 'Hypothyroidism',
    category: 'Endocrinology',
    pronunciationGuide: 'hy-poh-THY-royd-iz-um',
    simpleDefinition: 'An underactive thyroid gland that does not produce enough thyroid hormones, slowing down the body metabolism.',
    clinicalDetail: 'Characterized by elevated TSH and low free T4. Most common cause in iodine-sufficient areas is Hashimoto thyroiditis (autoimmune). Symptoms include fatigue, cold intolerance, weight gain, constipation.',
    commonExamplesOrRelated: ['TSH', 'Free T4', 'Levothyroxine', 'Hashimoto thyroiditis'],
  },
  {
    id: 'dict-10',
    term: 'Pleuritic Chest Pain',
    category: 'Respiratory',
    pronunciationGuide: 'ploor-IT-ik',
    simpleDefinition: 'Sharp, stabbing chest pain that noticeably worsens when you inhale deeply, cough, or sneeze.',
    clinicalDetail: 'Pain arising from inflammation of the parietal pleura, which is innervated by somatic nerves. Causes include pneumonia, pulmonary embolism, pleurisy, pericarditis, or pneumothorax.',
    commonExamplesOrRelated: ['Pneumonia', 'Pulmonary embolism', 'Pleurisy', 'Inspiratory pain'],
  },
];

export const ANATOMY_SYSTEMS: AnatomySystem[] = [
  {
    id: 'cardiovascular',
    name: 'Cardiovascular System',
    subtitle: 'Heart, Arteries, Veins & Capillaries',
    iconName: 'Heart',
    color: 'emerald',
    primaryOrgans: ['Heart (4 Chambers)', 'Aorta', 'Coronary Arteries', 'Systemic Veins', 'Capillary Networks'],
    keyFunctions: [
      'Pumps oxygenated blood and essential nutrients to every tissue',
      'Transports metabolic waste products and carbon dioxide to excretory organs',
      'Regulates systemic blood pressure and internal body temperature',
      'Distributes hormones and immune defense components throughout the body',
    ],
    commonConditions: ['Coronary Artery Disease', 'Hypertension', 'Heart Failure', 'Arrhythmias (e.g. Afib)', 'Valvular Heart Disease'],
    healthyHabits: ['150 mins weekly aerobic exercise', 'Mediterranean/DASH diet', 'Blood pressure monitoring', 'Avoiding tobacco/nicotine'],
    description: 'The cardiovascular system is the body’s continuous closed-loop transport network. The heart beats approximately 100,000 times per day, pumping roughly 2,000 gallons of blood to sustain cellular metabolism.',
  },
  {
    id: 'respiratory',
    name: 'Respiratory System',
    subtitle: 'Lungs, Bronchi, Trachea & Alveoli',
    iconName: 'Wind',
    color: 'teal',
    primaryOrgans: ['Lungs', 'Trachea', 'Bronchi & Bronchioles', 'Alveoli (Air Sacs)', 'Diaphragm'],
    keyFunctions: [
      'Facilitates vital gas exchange: absorbing O2 and exhaling CO2',
      'Maintains physiological acid-base balance via CO2 regulation',
      'Protects airway through filtration, ciliary clearance, and mucus defense',
      'Enables vocalization and speech production through vocal cord airflow',
    ],
    commonConditions: ['Asthma', 'COPD (Emphysema & Chronic Bronchitis)', 'Pneumonia', 'Sleep Apnea', 'Pulmonary Embolism'],
    healthyHabits: ['Smoke-free living', 'Diaphragmatic breathing practices', 'Good indoor air ventilation', 'Annual respiratory immunizations'],
    description: 'The respiratory system features over 300 million tiny alveoli in human lungs, creating a vast surface area equivalent to a tennis court for seamless oxygen transfer directly into the blood.',
  },
  {
    id: 'nervous',
    name: 'Nervous System',
    subtitle: 'Brain, Spinal Cord & Peripheral Nerves',
    iconName: 'Brain',
    color: 'indigo',
    primaryOrgans: ['Brain (Cerebrum, Cerebellum, Brainstem)', 'Spinal Cord', 'Cranial & Spinal Nerves', 'Autonomic Ganglia'],
    keyFunctions: [
      'Coordinates conscious voluntary movement and sensory perception',
      'Controls automatic life-sustaining autonomic functions (heart rate, digestion, respiration)',
      'Processes cognitive thought, memory storage, emotion, and language',
      'Facilitates rapid reflex responses to environmental stimuli',
    ],
    commonConditions: ['Migraine & Tension Headaches', 'Stroke / TIA', 'Neuropathy', 'Parkinsons & Alzheimers', 'Multiple Sclerosis'],
    healthyHabits: ['7-9 hours restorative sleep', 'Cognitive stimulation and learning', 'Stress resilience & mindfulness', 'Regular physical exercise'],
    description: 'The nervous system contains roughly 86 billion neurons connected by trillions of synaptic pathways, transmitting electrical and biochemical signals at speeds up to 268 miles per hour.',
  },
  {
    id: 'gastrointestinal',
    name: 'Gastrointestinal System',
    subtitle: 'Stomach, Intestines, Liver, Pancreas & Gallbladder',
    iconName: 'Activity',
    color: 'amber',
    primaryOrgans: ['Esophagus & Stomach', 'Small Intestine (Duodenum, Jejunum, Ileum)', 'Colon (Large Intestine)', 'Liver & Pancreas', 'Gallbladder'],
    keyFunctions: [
      'Breaks down dietary carbohydrates, proteins, and fats into absorbable molecules',
      'Absorbs vital water, electrolytes, minerals, and vitamins',
      'Houses the complex gut microbiome essential for immune modulation and mental health',
      'Metabolizes medications and filters toxins via the hepatic portal system',
    ],
    commonConditions: ['GERD / Acid Reflux', 'Irritable Bowel Syndrome (IBS)', 'Celiac Disease', 'Non-Alcoholic Fatty Liver Disease', 'Gallstones'],
    healthyHabits: ['High-fiber intake (25-35g daily)', 'Adequate daily hydration', 'Fermented foods & prebiotics', 'Limiting ultra-processed items'],
    description: 'The GI tract spans approximately 30 feet from mouth to rectum and hosts trillions of symbiotic microorganisms that synthesize vitamins (like Vitamin K) and train the immune system.',
  },
  {
    id: 'endocrine',
    name: 'Endocrine System',
    subtitle: 'Thyroid, Pancreas, Adrenals & Pituitary',
    iconName: 'Shield',
    color: 'cyan',
    primaryOrgans: ['Thyroid Gland', 'Pituitary Gland', 'Pancreatic Islets (Beta Cells)', 'Adrenal Glands', 'Parathyroid Glands'],
    keyFunctions: [
      'Secretes regulatory hormones directly into the bloodstream',
      'Regulates cellular metabolism, basal energy expenditure, and growth',
      'Controls blood glucose homeostasis via insulin and glucagon',
      'Manages the physiological stress response via cortisol and adrenaline',
    ],
    commonConditions: ['Type 1 & Type 2 Diabetes', 'Hypothyroidism & Hyperthyroidism', 'Adrenal Insufficiency', 'Metabolic Syndrome'],
    healthyHabits: ['Balanced low-glycemic nutrition', 'Consistent sleep-wake circadian rhythm', 'Regular resistance training', 'Stress management'],
    description: 'The endocrine system works hand-in-hand with the nervous system to maintain physiological homeostasis through delicate negative feedback loops that constantly fine-tune hormone levels.',
  },
  {
    id: 'renal',
    name: 'Renal & Urinary System',
    subtitle: 'Kidneys, Ureters, Bladder & Urethra',
    iconName: 'Filter',
    color: 'sky',
    primaryOrgans: ['Kidneys (Nephrons)', 'Renal Pelvis', 'Ureters', 'Urinary Bladder', 'Urethra'],
    keyFunctions: [
      'Filters roughly 200 quarts of blood daily to remove metabolic waste and urea',
      'Controls body fluid volume, electrolyte concentrations, and blood pH',
      'Secretes erythropoietin (EPO) to stimulate red blood cell production in bone marrow',
      'Activates Vitamin D into calcitriol for calcium absorption and bone density',
    ],
    commonConditions: ['Chronic Kidney Disease (CKD)', 'Urinary Tract Infections (UTI)', 'Kidney Stones (Nephrolithiasis)', 'Glomerulonephritis'],
    healthyHabits: ['Consistent water hydration', 'Limiting excessive sodium', 'Avoiding chronic NSAID overuse', 'Controlling blood pressure & glucose'],
    description: 'Each human kidney contains approximately 1 million microscopic filtering units called nephrons that continuously scrub the blood, recycling vital nutrients while discarding waste.',
  },
];
