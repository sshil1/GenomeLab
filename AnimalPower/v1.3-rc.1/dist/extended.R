v=read.csv("extended.csv")
v$R=mapply(function(design,n,alpha,e){
 z=function(w)pnorm(w-qnorm(1-alpha/2))+pnorm(-w-qnorm(1-alpha/2))
 Fpow=function(a,b,l)pf(qf(1-alpha,a,b),a,b,ncp=l,lower.tail=FALSE)
 switch(design,
 "Interaction"=Fpow(1,4*n-4,n*e^2/4),
 "Regression"=Fpow(2,n-3,n*e/(2-e)),
 "ANOVA"=Fpow(2,3*n-3,2*n*e^2),
 "Proportions"=z(2*(asin(sqrt(.25+e/2))-asin(.5))*sqrt(n/2)),
 "Correlation"=z(atanh(e)*sqrt(n-3)),
 power.t.test(n=n,delta=e,sd=1,sig.level=alpha,type=if(design=="Two groups")"two.sample" else if(design=="Paired")"paired" else "one.sample",strict=TRUE)$power)
},v$design,v$n,v$alpha,v$e)
v$error=abs(v$R-v$AnimalPower)
print(aggregate(error~design,v,max))
stopifnot(nrow(v)==2400,all(v$error<1e-5))
write.csv(v,'full-validation.csv',row.names=FALSE)
