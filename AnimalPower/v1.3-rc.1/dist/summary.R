v=read.csv("summary.csv")
for(i in 1:nrow(v))with(v[i,],{
 cov=sd^2*((1-rho)*diag(m)+rho)
 w=if(type=="cluster")rep(1/m,m) else {x=seq_len(m)-mean(seq_len(m));x/sum(x^2)}
 sigma=sqrt(drop(t(w)%*%cov%*%w))
 f=function(k)power.t.test(n=k,delta=d,sd=sigma,sig.level=.05,strict=TRUE)$power
 stopifnot(abs(f(8)-proposedPowerAt8)<1e-5,abs(f(n)-p)<1e-5,f(n)>=.8,n==2||f(n-1)<.8)
})
print(nrow(v))
