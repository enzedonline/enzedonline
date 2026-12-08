import { BaseAccordion } from '../components/accordion.js';

const fetchFeatureAlerts = async (assetId, type) => {
    try {
        const xapiKey = import.meta.env.VITE_DOC_API_KEY;
        const response = await fetch(`https://api.doc.govt.nz/${type}/${assetId}/alerts`, {
            headers: {
                'x-api-key': xapiKey
            }
        });
        if (!response.ok) {
            console.log(`Failed to fetch alerts: ${response.status} ${response.statusText}`);
            return Promise.resolve([]);
        }
        const responseJSON = await response.json();
        return Promise.resolve(responseJSON);
    } catch (error) {
        console.log('Error fetching feature alerts:', error);
        return Promise.resolve([]);
    }
};

function wrapPublishedReviewedNote(alertBody) {
    const alertDetails = alertBody.querySelectorAll('div.base-accordion-body');
    if (!alertDetails) return;

    alertDetails.forEach(alertDetail => {
        const nodes = Array.from(alertDetail.childNodes);

        for (const node of nodes) {
            if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
                const text = node.textContent.trim();
                const sentences = text.split('. ').map(s => s.trim()).filter(Boolean);

                const wrapper = document.createElement("div");
                wrapper.className = "doc-alert-dates";
                sentences.forEach((sentence, index) => {
                    wrapper.appendChild(document.createTextNode(sentence + (sentence.endsWith('.') ? '' : '.')));
                    if (index < sentences.length - 1) {
                        wrapper.appendChild(document.createElement("br"));
                    }
                });

                alertDetail.replaceChild(wrapper, node);
            }
        }
    });
};

export const renderFeatureAlerts = (alertsContainer, assetId, type) => {
    queueMicrotask(() => {
        fetchFeatureAlerts(assetId, type).then(responseJSON => {
            if (responseJSON.length) {
                const alerts = responseJSON[0].alerts;
                const alertBody = new BaseAccordion(alerts, 'doc-alert').element;
                wrapPublishedReviewedNote(alertBody);
                alertsContainer.appendChild(alertBody);
                const retrievedOn = document.createElement('div');
                retrievedOn.className = 'doc-alert-retrieved-on';
                retrievedOn.textContent = `Alerts updated ${new Date().toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', year: 'numeric' })}.`; // format 6 November 2026
                alertBody.appendChild(retrievedOn);
            }
        });
    });
};
