# Run in the directory containing verification.csv
v <- read.csv("verification.csv")
with(v, stopifnot(all(design %in% c("paired","two","unequal","anova"))))
v$reference <- with(v, ifelse(design=="anova",
 pf(qf(1-alpha,2,3*(n-1)),2,3*(n-1),ncp=2*n*effect^2,lower.tail=FALSE),
 NA_real_))
i <- v$design!="anova"
u <- v[i,]
df <- with(u,ifelse(design=="paired",n-1,n+m-2))
delta <- with(u, effect*sqrt(ifelse(design=="paired",n,n*m/(n+m))))
q <- qt(1-u$alpha/2,df)
v$reference[i] <- pt(-q,df,ncp=delta)+pt(q,df,ncp=delta,lower.tail=FALSE)
v$error <- abs(v$AnimalPower-v$reference)
print(R.version.string)
print(aggregate(error~design,v,max))
stopifnot(nrow(v)==11520, all(v$error < 1e-5))
write.csv(v,"replication.csv",row.names=FALSE)
set.seed(17122026)
sim <- function(type,n,d) {
  B <- 50000
  k <- switch(type,paired=1,two=2,anova=3)
  g <- lapply(switch(type,paired=d,two=c(0,d),anova=c(-d,0,d)),function(mu) matrix(rnorm(n*B,mu),n))
  means <- sapply(g,colMeans)
  mse <- Reduce("+",lapply(g,function(y) colSums((y-rep(colMeans(y),each=n))^2)))/(k*(n-1))
  statistic <- if(k==1)n*means[,1]^2/mse else n*rowSums((means-rowMeans(means))^2)/(mse*(k-1))
  a <- max(k-1,1); b <- k*(n-1)
  obs <- mean(statistic>qf(.95,a,b))
  expected <- if(d==0).05 else pf(qf(.95,a,b),a,b,ncp=n*d*d*switch(type,paired=1,two=.5,anova=2),lower.tail=FALSE)
  se <- sqrt(expected*(1-expected)/B)
  data.frame(type,n,d,B,obs,expected,se)
}
s <- do.call(rbind,lapply(c("two","paired","anova"),function(t)do.call(rbind,lapply(c(6,17),function(n)do.call(rbind,lapply(c(0,.5,1),function(d)sim(t,n,d)))))))
print(s)
write.csv(s,"simulation.csv",row.names=FALSE)
stopifnot(all(abs(s$obs-s$expected)<=5*s$se+1/50000))
