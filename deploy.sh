#!/bin/bash
 set -x
 
 git checkout dev
 
 git pull origin dev
 
 docker build -t apt-admin .
 
 docker rm -f apt-admin
 
 docker run -d --restart=always -p 3445:3000 --name apt-admin apt-admin
 
 #docker rmi apt-global-fincon-website
