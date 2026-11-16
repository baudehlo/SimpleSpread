import random, datetime, sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
random.seed(7)
reps = {"North":["Priya Shah","Tom Becker"],"South":["Ana Lopez","Marcus Reed"],"East":["Wei Chen","Hannah Ford"],"West":["Diego Ruiz","Kate Moran"]}
products = {"Widget":24.0,"Gadget":49.0,"Gizmo":89.0,"Doohickey":15.0}
weight = {"North":1.0,"South":0.8,"East":1.2,"West":0.9}
rows=[]
d=datetime.date(2026,1,2)
while d<=datetime.date(2026,6,30):
    if d.weekday()<5:
        for _ in range(random.choice([1,1,2])):
            reg=random.choice(list(reps)); p=random.choice(list(products))
            units=max(1,int(random.gauss(40,18)*weight[reg]*(1+ (d.month-1)*0.06)))
            rows.append((d,reg,random.choice(reps[reg]),p,units,products[p]))
    d+=datetime.timedelta(days=1)
wb=Workbook(); ws=wb.active; ws.title="Orders"
ws.append(["Date","Region","Rep","Product","Units","Unit Price"])
for r in rows: ws.append(list(r))
for c in ws[1]: c.font=Font(bold=True,color="FFFFFFFF"); c.fill=PatternFill("solid",fgColor="FF2F5597")
for row in ws.iter_rows(min_row=2):
    row[0].number_format="mmm d, yyyy"; row[5].number_format='"$"#,##0.00'
for col,w in zip("ABCDEF",[15,10,15,12,8,11]): ws.column_dimensions[col].width=w
ws.freeze_panes="A2"
wb.save(sys.argv[1]); print(len(rows),"rows")
