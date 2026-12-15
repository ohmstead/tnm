// Survival curves, keyed by site, then by staging basis or histology where one
// curve would be wrong for the others.
//
// HOW THIS WORKS
// --------------
// Every stage a student can reach must be accounted for, and test/selftest.js
// fails if one is not. Each stage is in exactly one of two places:
//
//   curves  { stage: label }   the figure has a curve for it; `label` is how that
//                              curve is labelled. Where a paper pools stages
//                              (one "Stage IV" curve for IVA-IVC) the label says so.
//   gaps    { stage: reason }  the figure has NO curve for it. The result screen
//                              says this instead of letting a student read the
//                              wrong line. `gapLinks` gives the next best source.
//
// `bundled: true`  the image is at assets/survival/<key>.png and is shown.
// `bundled: false` the figure is not stored here, so the app links to it. `curves` still lists what the
//                  linked figure contains.
//
// `by: 'T'` marks a figure stratified by T category rather than stage group;
// `curves` and `gaps` are then keyed by T.
//
// `stages` holds published estimates in words. They come from the same paper
// unless `stagesSource` says otherwise.
//
// `paperFile` is a local copy of the paper. PDFs are git-ignored, so a fresh clone
// does not have them and they are never deployed.
//
// Endpoints differ between papers (overall, disease-specific) and must never be
// conflated. See assets/survival/README.md for provenance and licences.

const CC_BY = { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' };
const CC_BY_NC = { name: 'CC BY-NC 4.0', url: 'https://creativecommons.org/licenses/by-nc/4.0/' };

const NO_STAGE_0 = 'Carcinoma in situ is not plotted.';
const NO_M1 = 'Patients with distant metastasis (M1) are not plotted.';

// Pooled across head and neck subsites: no subsite-specific M1 curve was found.
const M1_HNSCC = {
  text: 'Zhu R, et al. Eur Arch Otorhinolaryngol. 2025 — survival of 2,740 SEER patients with head and neck SCC metastatic at diagnosis, all subsites pooled',
  url: 'https://doi.org/10.1007/s00405-025-09305-z'
};
const HPV_M1 = {
  text: 'Comparison of AJCC 7 and AJCC 8 staging in oropharyngeal SCC. Oncologist. 2022;27(1):48-56 — Figure 2A includes a stage IV (M1) curve',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8842371/'
};

export const SURVIVAL = {
  'oropharynx-hpv:clinical': {
    key: 'oropharynx-hpv-clinical',
    bundled: true,
    endpoint: 'Overall survival',
    cohort: '1,246 patients, ICON-S validation cohort',
    citation:
      'O’Sullivan B, Huang SH, Su J, et al. Development and validation of a staging system for HPV-related oropharyngeal cancer by the International Collaboration on Oropharyngeal cancer Network for Staging (ICON-S). Lancet Oncol. 2016;17(4):440-451.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/26936027/',
    figure: 'Figure 3, AHR-New stage, validation cohort',
    paperFile: 'assets/survival/papers/1-s2.0-S1470204515005604-main.pdf',
    note: 'The AJCC Version 9 clinical stage-group table is unchanged from the 8th edition, which was derived from ICON-S. The cN definitions feeding it did change in Version 9.',
    curves: { I: 'I', II: 'II', III: 'III' },
    gaps: { IV: NO_M1 },
    gapLinks: { IV: HPV_M1 },
    stages: {}
  },
  'oropharynx-hpv:pathological': {
    key: 'oropharynx-hpv-pathological',
    bundled: true,
    endpoint: 'Overall survival',
    cohort: '6,294 patients at risk at time zero, National Cancer Database validation cohort',
    citation:
      'Ho AS, Huang SH, O’Sullivan B, et al. Derivation and validation of the AJCC9V pathological stage classification for HPV-positive oropharyngeal carcinoma: a multicentre registry analysis. Lancet Oncol. 2025;26(8):1113-1122.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/40645195/',
    figure: 'Figure 3C, AJCC Version 9, validation cohort',
    paperFile: 'assets/survival/papers/1-s2.0-S1470204525002815-main.pdf',
    note: 'The vertical axis is broken: it jumps from 0 to 50%, which makes the stages look further apart than they are.',
    curves: { I: 'Stage I', II: 'Stage II', III: 'Stage III' },
    gaps: { IV: NO_M1 },
    gapLinks: { IV: HPV_M1 },
    stages: {}
  },

  nasopharynx: {
    key: 'nasopharynx',
    bundled: true,
    licence: CC_BY,
    endpoint: 'Overall survival',
    cohort: '4,914 patients, median follow-up 68 months',
    citation:
      'Pan JJ, Mai HQ, Ng WT, et al. Ninth Version of the AJCC and UICC Nasopharyngeal Cancer TNM Staging Classification. JAMA Oncol. 2024;10(12):1627-1635.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11581663/',
    figure: 'Figure 2B, Version 9 (corrected 19 December 2024)',
    curves: {
      IA: 'Stage IA',
      IB: 'Stage IB',
      II: 'Stage II',
      III: 'Stage III',
      IVA: 'Stage IVA',
      IVB: 'Stage IVB'
    },
    gaps: {},
    stages: {
      IA: '~97% 5-year OS',
      IB: '~96% 5-year OS',
      II: '~93% 5-year OS',
      IVA: '~61% 5-year OS',
      IVB: '~44% 5-year OS'
    }
  },

  salivary: {
    key: 'salivary',
    bundled: true,
    endpoint: 'Overall survival',
    cohort: '8,409 patients with surgically treated major gland carcinoma, National Cancer Database',
    citation:
      'Huang SH, Cotler J, Palis B, et al. Proposed Version Nine of the AJCC and UICC TNM Classification for Salivary Gland Carcinoma. JAMA Otolaryngol Head Neck Surg. 2026;152(4):366-375.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12902923/',
    figure: 'Figure 2D, proposed (Version 9) stage groups',
    paperFile: 'assets/survival/papers/nihms-2190032.pdf',
    note: 'Major glands only; the paper validated the same groups separately in minor gland carcinoma. The stage I confidence interval is misprinted in the original (91.9-91.1).',
    curves: {
      I: 'I',
      II: 'II',
      IIIA: 'IIIA',
      IIIB: 'IIIB',
      IV: 'IV'
    },
    gaps: {},
    stages: {
      I: '93.1% 5-year OS',
      II: '89.2% 5-year OS',
      IIIA: '75.9% 5-year OS',
      IIIB: '46.6% 5-year OS',
      IV: '17.0% 5-year OS'
    }
  },

  'oral-cavity': {
    // NOT assets/survival/unverified-oral-cavity.png, whose source is unknown.
    key: 'oral-cavity-ajcc8',
    bundled: true,
    licence: CC_BY,
    endpoint: 'Overall survival',
    cohort: '391 patients, single German centre',
    citation:
      'Struckmeier AK, Eichhorn P, Agaimy A, et al. Comparison of the 7th and revised 8th UICC editions (2020) for oral squamous cell carcinoma: How does the reclassification impact staging and survival? Virchows Arch. 2024;484(6):901-913.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11186894/',
    figure: 'Figure 2B, revised 8th edition stage',
    note: 'Staged with the revised UICC 8th edition, whose oral cavity T3 and T4a criteria match the corrected AJCC wording used here. Stages III and IVA do not separate (p = 0.906) and their curves cross.',
    curves: { I: 'I', II: 'II', III: 'III', IVA: 'IVA', IVB: 'IVB' },
    gaps: { 0: NO_STAGE_0, IVC: NO_M1 },
    gapLinks: { IVC: M1_HNSCC },
    stages: {}
  },

  'oropharynx-p16neg': {
    key: 'oropharynx-p16neg',
    bundled: true,
    licence: CC_BY,
    endpoint: 'Overall survival',
    cohort: '66 p16-negative patients, single Japanese centre',
    citation:
      'Yamashita Y, Ikegami T, Hirakawa H, et al. Staging and prognosis of oropharyngeal carcinoma according to the 8th Edition of the American Joint Committee on Cancer Staging Manual in human papillomavirus infection. Eur Arch Otorhinolaryngol. 2019;276(3):827-836.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6411679/',
    figure: 'Figure 3C, p16-negative patients',
    note: 'A small cohort: only stage I separates, and stage II finishes below stage IV. Read it as a sign of how little stage-specific data exists for p16-negative disease, not as the true order of the stages.',
    curves: {
      I: 'Stage I',
      II: 'Stage II',
      III: 'Stage III',
      IVA: 'Stage IV (IVA and IVB pooled)',
      IVB: 'Stage IV (IVA and IVB pooled)'
    },
    gaps: { 0: NO_STAGE_0, IVC: NO_M1 },
    gapLinks: { IVC: M1_HNSCC },
    stages: {}
  },

  hypopharynx: {
    key: 'hypopharynx',
    bundled: true,
    licence: CC_BY,
    endpoint: 'Overall survival',
    cohort: '652 patients with stage III-IVB disease, four Taiwanese centres, 2003-2012',
    edition: 'AJCC 7th edition',
    citation:
      'Tsai YT, Chen WC, Chien CY, et al. Treatment patterns and survival outcomes of advanced hypopharyngeal squamous cell carcinoma. World J Surg Oncol. 2020;18(1):82.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7195763/',
    figure: 'Figure 2A, clinical stage',
    note: 'These patients were staged with the AJCC 7th edition. The stage-group table is the same in the 8th, but the 8th moves nodes with overt extranodal extension to N3b, so some patients plotted as III or IVA would now be IVB.',
    curves: { III: 'III', IVA: 'IVA', IVB: 'IVB' },
    gaps: {
      0: NO_STAGE_0,
      I: 'The study enrolled stage III-IV disease only.',
      II: 'The study enrolled stage III-IV disease only.',
      IVC: NO_M1
    },
    gapLinks: {
      I: {
        text: 'Lin HH, et al. Otolaryngol Head Neck Surg. 2025;173(4):903-910 — 200 surgically treated patients staged with the AJCC 8th edition',
        url: 'https://doi.org/10.1002/ohn.1311'
      },
      II: {
        text: 'Lin HH, et al. Otolaryngol Head Neck Surg. 2025;173(4):903-910 — 200 surgically treated patients staged with the AJCC 8th edition',
        url: 'https://doi.org/10.1002/ohn.1311'
      },
      IVC: M1_HNSCC
    },
    stages: {
      III: '54.3% 5-year OS',
      IVA: '39.1% 5-year OS',
      IVB: '19.4% 5-year OS'
    }
  },

  larynx: {
    key: 'larynx',
    bundled: true,
    licence: CC_BY,
    endpoint: 'Overall survival',
    cohort: '1,020 patients given definitive treatment, single Korean centre, 2002-2020',
    citation:
      'Choi N, Kim J, Yi H, et al. The use of artificial intelligence models to predict survival in patients with laryngeal squamous cell carcinoma. Sci Rep. 2023;13:9734.',
    url: 'https://doi.org/10.1038/s41598-023-35627-1',
    figure: 'Figure 1, overall survival panel and legend',
    note: 'Time is in months. The vertical drop at 60 months falls where the plot stops counting follow-up, so do not read it as survival at that moment. Stages II and III overlap throughout.',
    curves: {
      I: 'Stage I',
      II: 'Stage II',
      III: 'Stage III',
      IVA: 'Stage IV (not subdivided)',
      IVB: 'Stage IV (not subdivided)'
    },
    gaps: { 0: NO_STAGE_0, IVC: 'The single stage IV curve covers patients given definitive treatment, so it does not represent M1 disease.' },
    gapLinks: {
      IVA: {
        text: 'Outcomes of organ preservation treatment in advanced laryngeal carcinoma. Mol Clin Oncol. 2023;18:1 — 630 patients, separate curves for III, IVA and IVB',
        url: 'https://doi.org/10.3892/mco.2022.2597'
      },
      IVB: {
        text: 'Outcomes of organ preservation treatment in advanced laryngeal carcinoma. Mol Clin Oncol. 2023;18:1 — 630 patients, separate curves for III, IVA and IVB',
        url: 'https://doi.org/10.3892/mco.2022.2597'
      },
      IVC: M1_HNSCC
    },
    stages: {}
  },

  sinonasal: {
    key: 'sinonasal',
    bundled: true,
    licence: CC_BY,
    endpoint: 'Overall survival',
    cohort: '226 patients, population-based, southern Sweden, 2001-2019',
    citation:
      'Hafström A, Sjövall J, Persson SS, et al. Outcome for sinonasal malignancies: a population-based survey. Eur Arch Otorhinolaryngol. 2022;279(5):2611-2622.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8986678/',
    figure: 'Figure 1b, UICC 8th edition stage',
    note: 'All sinonasal histologies are pooled, including adenocarcinoma, esthesioneuroblastoma and mucosal melanoma; about half were squamous cell carcinoma. Stages I to III overlap.',
    curves: {
      I: 'Stage I',
      II: 'Stage II',
      III: 'Stage III',
      IVA: 'Stage IVA',
      IVB: 'Stage IVB',
      IVC: 'Stage IVC'
    },
    gaps: { 0: NO_STAGE_0 },
    stages: {
      I: 'Median OS 125 months',
      II: 'Median OS 146 months',
      III: 'Median OS 140 months',
      IVA: 'Median OS 94 months',
      IVB: 'Median OS 15 months',
      IVC: 'Median OS 7 months'
    }
  },

  'cervical-unknown-primary': {
    key: 'cervical-unknown-primary',
    bundled: false,
    endpoint: 'Overall survival',
    cohort: '97 patients with head and neck unknown primary, single German centre, 2009-2018',
    citation:
      'Boeker R, Stromberger C, Heiland M, et al. Carcinoma of Unknown Primary and the 8th Edition TNM Classification for Head and Neck Cancer. Laryngoscope. 2021;131(9):E2534-E2542.',
    url: 'https://doi.org/10.1002/lary.29499',
    figure: 'Reports overall survival by UICC 8th edition stage',
    note: 'p16-positive, EBV-positive and p16-negative patients are all included. Only the p16-negative, EBV-negative patients belong to this chapter, and most of those (56%) were stage IVB.',
    curves: { III: 'Stage III', IVA: 'Stage IVA', IVB: 'Stage IVB', IVC: 'Stage IVC' },
    gaps: {},
    stages: {}
  },

  'mucosal-melanoma': {
    key: 'mucosal-melanoma',
    bundled: true,
    licence: CC_BY,
    endpoint: 'Overall survival',
    cohort: '262 patients, single Chinese centre, 1986-2018',
    citation:
      'Xu QQ, Lai YZ, Huang ZL, et al. Clinical outcomes and patterns of failure of head and neck mucosal melanoma treated with multiple treatment modalities. Radiat Oncol. 2021;16:138.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8317323/',
    figure: 'Figure 1, overall survival panel, AJCC 8th edition stage',
    note: 'Only 12 patients were stage IVB, and the IVA and IVB curves do not differ significantly (p = 0.551).',
    curves: { III: 'III', IVA: 'IVa', IVB: 'IVb' },
    gaps: { IVC: NO_M1 + ' No stage-specific curve for IVC mucosal melanoma of the head and neck was found.' },
    stages: {
      III: '67.0% 5-year OS',
      IVA: '24.1% 5-year OS',
      IVB: '8.3% 5-year OS'
    }
  },

  cutaneous: {
    key: 'cutaneous',
    bundled: true,
    by: 'T',
    // The bundled figure is panel D of the Karia figure, which plots OVERALL
    // survival. Panels A-C of the same figure are cumulative incidence of local
    // recurrence, nodal metastasis and disease-specific death — not survival
    // curves — so the endpoint here is overall survival, not DSS.
    endpoint: 'Overall survival',
    cohort: '680 primary head & neck cutaneous SCC tumours in 459 patients, 2000-2009',
    citation:
      'Karia PS, Morgan FC, Califano JA, Schmults CD. Comparison of Tumor Classifications for Cutaneous Squamous Cell Carcinoma of the Head and Neck in the 7th vs 8th Edition of the AJCC Cancer Staging Manual. JAMA Dermatol. 2018;154(2):175-181.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/29261835/',
    figure: 'Figure, panel D, AJCC 8th edition T category',
    paperFile: 'assets/survival/papers/jamadermatology_karia_2017_oi_170055.pdf',
    note: 'The T4b curve is drawn from only 2 tumours, so its steep fall means very little, and no adjacent pair of curves differs significantly. The "80" at the left end of the time axis is printed that way in the paper; it should read 0.',
    curves: { T1: 'T1', T2: 'T2', T3: 'T3', T4b: 'T4b' },
    gaps: {
      Tis: NO_STAGE_0,
      T4a: 'The cohort contained no T4a tumours.'
    },
    stages: {}
  },

  'thyroid:differentiated': {
    key: 'thyroid',
    bundled: true,
    licence: CC_BY_NC,
    endpoint: 'Disease-specific survival',
    cohort: '2,294 surgically treated patients, single Korean centre, mean follow-up 11 years',
    citation:
      'Kim K, Kim JK, Lee CR, et al. Comparison of long-term prognosis for differentiated thyroid cancer according to the 7th and 8th editions of the AJCC/UICC TNM staging system. Ther Adv Endocrinol Metab. 2020;11:2042018820921019.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7238312/',
    figure: 'Figure 2b, 8th edition stage',
    note: 'The vertical axis starts at 0.6, not 0, which exaggerates the differences. Stage IV is 17 patients.',
    curves: { I: '1', II: '2', III: '3', IVB: '4b' },
    gaps: { IVA: 'The paper plots no separate stage IVA curve.' },
    gapLinks: {
      IVA: {
        text: 'Evaluating Disease-specific Survival Prediction of Risk Stratification and TNM Systems in Differentiated Thyroid Cancer. J Clin Endocrinol Metab. 2023 — Figure 1G, stage IV pooled',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10188308/'
      }
    },
    stages: {
      I: '98–100% expected 10-year DSS',
      II: '85–95% expected 10-year DSS',
      III: '60–70% expected 10-year DSS',
      IVA: '<50% expected 10-year DSS',
      IVB: '<50% expected 10-year DSS'
    },
    stagesSource:
      'Tuttle RM, et al. Thyroid. 2017;27(6):751-756. These are expected ranges, not read from the figure, which comes from a different cohort.'
  },
  'thyroid:medullary': {
    key: 'thyroid-medullary',
    bundled: false,
    endpoint: 'Cancer-specific survival',
    cohort: '182 patients, single Korean centre, 1995-2015',
    citation:
      'Park SY, Cho YY, Kim HI, et al. Clinical Validation of the Prognostic Stage Groups of the Eighth-Edition TNM Staging for Medullary Thyroid Carcinoma. J Clin Endocrinol Metab. 2018;103(12):4609-4616.',
    url: 'https://doi.org/10.1210/jc.2018-01386',
    figure: 'Reports survival by AJCC 8th edition stage',
    curves: {
      I: 'Stage I',
      II: 'Stage II',
      III: 'Stage III',
      IVA: 'Stage IVA',
      IVB: 'Stage IVB',
      IVC: 'Stage IVC'
    },
    gaps: {},
    stages: {}
  },
  'thyroid:anaplastic': {
    key: 'thyroid-anaplastic',
    bundled: true,
    licence: CC_BY,
    endpoint: 'Overall survival',
    cohort: '757 patients, Japanese national consortium',
    citation:
      'Onoda N, Sugitani I, Ito KI, et al. Evaluation of the 8th Edition TNM Classification for Anaplastic Thyroid Carcinoma. Cancers (Basel). 2020;12(3):552.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7139873/',
    figure: 'Figure 2b, 8th edition stage',
    curves: { IVA: 'Stage IVA', IVB: 'Stage IVB', IVC: 'Stage IVC' },
    gaps: {},
    stages: {
      IVA: 'Median OS 15.8 months',
      IVB: 'Median OS 6.1 months',
      IVC: 'Median OS 2.8 months'
    }
  },

  sarcoma: {
    key: 'sarcoma',
    bundled: true,
    by: 'T',
    licence: CC_BY_NC,
    endpoint: 'Overall survival',
    cohort: '471 patients, single Chinese centre, 1990-2021',
    citation:
      'Du D, Wu S, Wang Z, et al. Novel Location-Grading-Node-Metastasis Staging System in Patients With Head and Neck Soft Tissue Sarcoma. J Otolaryngol Head Neck Surg. 2025;54:19160216251333359.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12049617/',
    figure: 'Figure 1A, AJCC 8th edition T category',
    note: 'AJCC defines no stage groups here, so the figure is by T category. T1, T2 and T3 do not separate; invasion of adjoining structures (T4) is what matters. The staging system this paper goes on to propose is not AJCC’s.',
    curves: { T1: 'T1', T2: 'T2', T3: 'T3', T4a: 'T4a', T4b: 'T4b' },
    gaps: {},
    stages: {}
  }
};

/**
 * The survival entry for a site, narrowed by staging basis or by a pre-question
 * answer (thyroid histology) where those change which curve applies.
 */
export function survivalFor(siteId, basis, pre = {}) {
  const keys = [basis, ...Object.values(pre)].map((k) => `${siteId}:${k}`);
  const hit = keys.find((k) => SURVIVAL[k]);
  return (hit && SURVIVAL[hit]) || SURVIVAL[siteId] || null;
}

/** Which curve a result belongs to: { code, label } or { code, gap, link }. */
export function curveFor(entry, stage, T) {
  const code = entry.by === 'T' ? T : stage;
  const link = entry.gapLinks?.[code];
  return entry.curves[code]
    ? { code, label: entry.curves[code], link }
    : { code, gap: entry.gaps[code], link };
}
