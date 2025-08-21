pipeline {
     agent any
 
     stages {
     	stage('Build & Deploy') {
             steps {
                 sh """ sudo -u ubuntu bash -c 'cd /home/antino/apt_global_admin && bash deploy.sh'
                 """
             }
         } 
         
     }
 }
//
