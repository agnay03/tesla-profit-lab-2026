-- Return only exceptions. Costs, taxes and minority interests are positive deductions.
WITH differences AS (
  SELECT period,
    revenue-sales-credits-leasing-energy-services AS revenue_gap,
    cost-salesCost-leaseCost-energyCost-serviceCost AS cost_gap,
    gross-revenue+cost AS gross_gap,
    opex-rd-admin AS expense_gap,
    operating-gross+opex AS operating_gap,
    pretax-operating-interest+expense-other AS pretax_gap,
    net-pretax+tax AS net_gap,
    common-net+nci AS ownership_gap
  FROM pnl
)
SELECT * FROM differences
WHERE max(abs(revenue_gap),abs(cost_gap),abs(gross_gap),abs(expense_gap),
          abs(operating_gap),abs(pretax_gap),abs(net_gap),abs(ownership_gap)) > 0.000001;
