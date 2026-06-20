export const DASHBOARD = {
    TITLE: "Aujourd'hui",
    MAIN_CHART: {
        TITLE: "Transactions par heure",
        SUBTITLE: "Transactions par heure",
        TOTAL_LABEL: "Total aujourd'hui",
    },
}
export const DASHBOARD_COMPONENT = {
    MAINCHART: {
        TITLE: "Volume brut",
    },
    SIDE_STATS: {},
    MINI_CARD: {
        ITEM: {
            PERIODE: "période précédente ",
            PERIODE_: "vs période précédente ",
        },
        REPORTSOVERVIEW: {
            TITLE: "Votre aperçu",
            DATE: "Plage de dates",
            ACTION: "Actions",
            MODAL: {
                TITLE: "Ajouter des Graphes",
                BUTTON_CANCEL: "Annuler",
                BUTTON_APPLY: "Appliquer",
            },
            BOTTOM_SECTION: {
                CARD: {
                    TITLE: "Échecs de paiement",
                    EMPTY: "Aucune donnée"
                },
                CARD_: {
                    TITLE: "Meilleurs clients par montant dépensé",
                    INFO: "Toutes les périodes"
                }

            },
        }
    }
}

export const TRANSACTIONS_COMPONENT_FORM = {
    TITLE_MODIFICATION: "Modifier la transaction",
    TITLE_CREATION: "Nouvelle transaction",
    FORM: {
        NOM: {
            LABEL: "Nom du client",
            PLACEHOLDER: "Nom du client",
        },
        EMAIL: {
            LABEL: "Email",
            PLACEHOLDER: "Email du client",
        },
        MONTANT: {
            LABEL: "Montant (FCFA)",
            PLACEHOLDER: "Montant de la transaction",
        },
    },
    BUTTON: {
        CANCEL: "Annuler",
        UPDATE: "Mettre à jour",
        ADD: "Ajouter",
    }

}

export const TRANSACTIONS_COMPONENT_INDEX_TABLE = {
    HEADERS: "Clients",
    HEADERS_1: "Email",
    HEADERS_2: "Montant (FCFA)",
    HEADERS_3: "Méthode de paiement",
    HEADERS_4: "Statut",
    HEADERS_5: "Date",
    HEADERS_6: "Actions",
}

export const BALANCE_SUMMARY_COMPONENT = {
    HEADER: {
        TITLE: "Soldes",
        BUTTON: "Gérer les virements",
    },
    SUMMARY: {
        TITLE: "Récapitulatif du solde",
        TYPE: "Type de paiement",
        AMOUNT: "Montant",
    },
    ACTIVITY: {
        TITLE: "Activité récente",
        BUTTON_TEXT: "Virements",
        BUTTON_TEXT_: "Toutes les activités",
        EMPTY: "Aucun virement n’a été trouvé"
    },
    RIGHT_SIDEBAR: {
        TITLE: "Rapports",
        ITEM: {
            TITLE: "Récapitulatif du solde",
        },
        ITEM_: {
            TITLE: "Rapprochement des virements",
        }
    }
}

/* 
export const DASHBOARD = {
  TITLE: "dashboard.title",
  MAIN_CHART: {
    TITLE: "dashboard.mainChart.title",
    SUBTITLE: "dashboard.mainChart.subtitle",
    TOTAL_LABEL: "dashboard.mainChart.totalLabel",
  },
};

export const DASHBOARD_COMPONENT = {
  MAINCHART: {
    TITLE: "dashboard.components.mainChart.title",
  },
  SIDE_STATS: {},
  MINI_CARD: {
    ITEM: {
      PERIODE: "dashboard.components.miniCard.item.previousPeriod",
      PERIODE_: "dashboard.components.miniCard.item.previousPeriodComparison",
    },
    REPORTSOVERVIEW: {
      TITLE: "dashboard.components.miniCard.reportsOverview.title",
      DATE: "dashboard.components.miniCard.reportsOverview.date",
      ACTION: "dashboard.components.miniCard.reportsOverview.action",
      MODAL: {
        TITLE: "dashboard.components.miniCard.reportsOverview.modal.title",
        BUTTON_CANCEL:
          "dashboard.components.miniCard.reportsOverview.modal.buttonCancel",
        BUTTON_APPLY:
          "dashboard.components.miniCard.reportsOverview.modal.buttonApply",
      },
      BOTTOM_SECTION: {
        CARD: {
          TITLE:
            "dashboard.components.miniCard.reportsOverview.bottomSection.paymentFailuresCard.title",
          EMPTY:
            "dashboard.components.miniCard.reportsOverview.bottomSection.paymentFailuresCard.empty",
        },
        CARD_: {
          TITLE:
            "dashboard.components.miniCard.reportsOverview.bottomSection.topCustomersCard.title",
          INFO:
            "dashboard.components.miniCard.reportsOverview.bottomSection.topCustomersCard.info",
        },
      },
    },
  },
};

export const TRANSACTIONS_COMPONENT_FORM = {
  TITLE_MODIFICATION: "transactions.form.titleModification",
  TITLE_CREATION: "transactions.form.titleCreation",
  FORM: {
    NOM: {
      LABEL: "transactions.form.fields.name.label",
      PLACEHOLDER: "transactions.form.fields.name.placeholder",
    },
    EMAIL: {
      LABEL: "transactions.form.fields.email.label",
      PLACEHOLDER: "transactions.form.fields.email.placeholder",
    },
    MONTANT: {
      LABEL: "transactions.form.fields.amount.label",
      PLACEHOLDER: "transactions.form.fields.amount.placeholder",
    },
  },
  BUTTON: {
    CANCEL: "transactions.form.buttons.cancel",
    UPDATE: "transactions.form.buttons.update",
    ADD: "transactions.form.buttons.add",
  },
};

export const TRANSACTIONS_COMPONENT_INDEX_TABLE = {
  HEADERS: "transactions.table.headers.client",
  HEADERS_1: "transactions.table.headers.email",
  HEADERS_2: "transactions.table.headers.amount",
  HEADERS_3: "transactions.table.headers.paymentMethod",
  HEADERS_4: "transactions.table.headers.status",
  HEADERS_5: "transactions.table.headers.date",
  HEADERS_6: "transactions.table.headers.actions",
};

export const BALANCE_SUMMARY_COMPONENT = {
  HEADER: {
    TITLE: "balanceSummary.header.title",
    BUTTON: "balanceSummary.header.button",
  },
  SUMMARY: {
    TITLE: "balanceSummary.summary.title",
    TYPE: "balanceSummary.summary.paymentType",
    AMOUNT: "balanceSummary.summary.amount",
  },
  ACTIVITY: {
    TITLE: "balanceSummary.activity.title",
    BUTTON_TEXT: "balanceSummary.activity.buttonTransfers",
    BUTTON_TEXT_: "balanceSummary.activity.buttonAllActivities",
    EMPTY: "balanceSummary.activity.empty",
  },
  RIGHT_SIDEBAR: {
    TITLE: "balanceSummary.rightSidebar.title",
    ITEM: {
      TITLE: "balanceSummary.rightSidebar.items.balanceSummary.title",
    },
    ITEM_: {
      TITLE:
        "balanceSummary.rightSidebar.items.transfersReconciliation.title",
    },
  },
}; */