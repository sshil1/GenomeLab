x=read.csv("models.csv")
stopifnot(nrow(x)==144)
for(i in 1:nrow(x))with(x[i,],{
 if(kind=="survival"){
 D=ceiling((qnorm(1-alpha/2)+qnorm(target))^2/(.25*log(effect)^2))
 stopifnot(events==D,n==ceiling(D/m/2))
 } else {
 z=0:(m-1);Z=cbind(1,z)
 V=Z%*%diag(c(2,slope^2))%*%t(Z)+diag(m)*residual^2
 sd=sqrt(solve(t(Z)%*%solve(V,Z))[2,2])
 f=function(j)power.t.test(n=j,delta=effect,sd=sd,sig.level=alpha,strict=TRUE)$power
 stopifnot(abs(f(n)-power)<1e-5, f(n)>=target, n==2||f(n-1)<target)
 }
})
print(table(x$kind))
