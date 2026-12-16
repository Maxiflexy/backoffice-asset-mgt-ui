pipeline {
    agent any

    environment {
        FILE_NAME   = "camp-backoffice-web"
        DEPLOY_PATH = '/var/www/html'
        LIVE_PATH   = "${DEPLOY_PATH}/${FILE_NAME}"
        STAGE_PATH  = "${DEPLOY_PATH}/${FILE_NAME}.new"
        APP_PATH    = "${DEPLOY_PATH}/${FILE_NAME}/browser"
        APP_PORT    = '7003'
        BUILD_OUT   = 'backoffice-ui/dist/backoffice-ui'
        KEEP_BACKUPS = '5'
    }

    tools {
        nodejs 'nvm-24'
    }

    options {
        buildDiscarder(logRotator(numToKeepStr: '5'))
        timeout(time: 30, unit: 'MINUTES')
        skipStagesAfterUnstable()
        disableConcurrentBuilds()
    }

    stages {
        stage('Environment Setup') {
            steps {
                script {
                    if (env.BRANCH_NAME == 'develop') {
                        env.ENVIRONMENT        = 'develop'
                        env.USER               = 'ubuntu'
                        env.TARGET_SERVER      = '10.0.0.59'
                        env.SSH_CREDENTIALS_ID = 'lucid-dev-server-key'
                        env.BUILD_COMMAND      = 'npm run build'
                        env.SLACK_CHANNEL      = '#team-infrastructure-and-devops'
                        env.NODE_VERSION       = '20.19'
                        env.PM2_APP_NAME       = 'camp-backoffice-web'
                    } else {
                        error("Deployment not configured for branch: ${env.BRANCH_NAME}")
                    }

                    echo "🌍 Environment: ${env.ENVIRONMENT}"
                    echo "🎯 Target Server: ${env.TARGET_SERVER}"
                    echo "🔨 Build Command: ${env.BUILD_COMMAND}"
                }
            }
        }

        stage('Checkout') {
            steps {
                echo "Deploying from branch: ${env.BRANCH_NAME}"
                checkout scm
            }
        }

        stage('Build') {
            steps {
                script {
                    def nodeHome = tool name: 'nvm-24', type: 'jenkins.plugins.nodejs.tools.NodeJSInstallation'
                    env.PATH = "${nodeHome}/bin:${env.PATH}"

                    dir('backoffice-ui') {
                        sh """
                            export NVM_DIR="\$HOME/.nvm"
                            [ -s "\$NVM_DIR/nvm.sh" ] && . "\$NVM_DIR/nvm.sh"
                            nvm install ${env.NODE_VERSION}
                            nvm use ${env.NODE_VERSION}
                            echo "Node: \$(node --version)  NPM: \$(npm --version)"

                            npm ci || npm i

                            echo "Building for ${env.ENVIRONMENT}..."
                            ${env.BUILD_COMMAND}
                        """

                        // Hard gate: never move on to Deploy without a real build.
                        sh '''
                            echo "Build output:"
                            ls -la dist/ dist/backoffice-ui/ dist/backoffice-ui/browser/ 2>&1 | head -40
                            if [ ! -f dist/backoffice-ui/browser/index.html ]; then
                                echo "❌ dist/backoffice-ui/browser/index.html not found. Refusing to deploy."
                                find dist -maxdepth 3 2>/dev/null | head -50
                                exit 1
                            fi
                            echo "✅ index.html present, $(find dist/backoffice-ui/browser -type f | wc -l) files in build"
                        '''
                    }
                }
            }
        }

        stage('Pre-deployment Checks') {
            steps {
                withCredentials([sshUserPrivateKey(credentialsId: "${env.SSH_CREDENTIALS_ID}", keyFileVariable: 'SSH_KEY')]) {
                    sh """
                        ssh -o ConnectTimeout=10 -o BatchMode=yes -o StrictHostKeyChecking=no -i \${SSH_KEY} ${env.USER}@${env.TARGET_SERVER} '
                            echo "✅ Connected to \$(hostname)"
                            df -h ${env.DEPLOY_PATH}
                        '
                    """
                }
            }
        }

        stage('Upload to Staging') {
            steps {
                withCredentials([sshUserPrivateKey(credentialsId: "${env.SSH_CREDENTIALS_ID}", keyFileVariable: 'SSH_KEY')]) {
                    // Upload into a separate .new directory. The live directory is not touched here.
                    sh """
                        SSH="ssh -o BatchMode=yes -o StrictHostKeyChecking=no -i \${SSH_KEY} ${env.USER}@${env.TARGET_SERVER}"

                        \$SSH 'sudo rm -rf ${env.STAGE_PATH} && sudo mkdir -p ${env.STAGE_PATH} && sudo chown ${env.USER}:${env.USER} ${env.STAGE_PATH}'

                        echo "📦 Uploading build to ${env.STAGE_PATH}..."
                        tar -C ${env.BUILD_OUT} -czf - . | \$SSH 'tar -C ${env.STAGE_PATH} -xzf -'

                        \$SSH '
                            if [ ! -f ${env.STAGE_PATH}/browser/index.html ]; then
                                echo "❌ Upload incomplete: index.html missing in staging"
                                ls -la ${env.STAGE_PATH}
                                exit 1
                            fi
                            echo "✅ Staging verified: \$(find ${env.STAGE_PATH} -type f | wc -l) files"
                        '
                    """
                }
            }
        }

        stage('Swap and Restart') {
            steps {
                withCredentials([sshUserPrivateKey(credentialsId: "${env.SSH_CREDENTIALS_ID}", keyFileVariable: 'SSH_KEY')]) {
                    sh """
                        ssh -o BatchMode=yes -o StrictHostKeyChecking=no -i \${SSH_KEY} ${env.USER}@${env.TARGET_SERVER} '
                            set -e
                            export NVM_DIR="\$HOME/.nvm"
                            [ -s "\$NVM_DIR/nvm.sh" ] && . "\$NVM_DIR/nvm.sh"
                            nvm use ${env.NODE_VERSION} >/dev/null

                            BK="${env.LIVE_PATH}-\$(date +%Y%m%d-%H%M%S)-${env.ENVIRONMENT}-bk"

                            # Swap: current live becomes the backup, staging becomes live.
                            if [ -d ${env.LIVE_PATH} ]; then sudo mv ${env.LIVE_PATH} "\$BK"; fi
                            sudo mv ${env.STAGE_PATH} ${env.LIVE_PATH}
                            echo "🔁 Swapped. Previous build saved at \$BK"

                            if pm2 describe ${env.PM2_APP_NAME} >/dev/null 2>&1; then
                                pm2 restart ${env.PM2_APP_NAME}
                            else
                                pm2 serve ${env.APP_PATH} ${env.APP_PORT} --name ${env.PM2_APP_NAME} --spa
                            fi
                            pm2 save

                            # Health check. Roll back automatically if the app does not serve HTML.
                            set +e
                            for i in 1 2 3 4 5 6; do
                                if curl -fsS http://localhost:${env.APP_PORT}/ | grep -qi "<html"; then
                                    echo "✅ Health check passed"
                                    exit 0
                                fi
                                sleep 3
                            done

                            echo "❌ Health check failed, rolling back to \$BK"
                            if [ -d "\$BK" ]; then
                                sudo rm -rf ${env.LIVE_PATH}
                                sudo mv "\$BK" ${env.LIVE_PATH}
                                pm2 restart ${env.PM2_APP_NAME}
                            fi
                            exit 1
                        '
                    """
                    echo "🎉 Deployment completed successfully to ${env.ENVIRONMENT}!"
                }
            }
        }

        stage('Cleanup') {
            steps {
                withCredentials([sshUserPrivateKey(credentialsId: "${env.SSH_CREDENTIALS_ID}", keyFileVariable: 'SSH_KEY')]) {
                    // ls -d lists the backup directories themselves, not their contents.
                    sh """
                        ssh -o BatchMode=yes -o StrictHostKeyChecking=no -i \${SSH_KEY} ${env.USER}@${env.TARGET_SERVER} '
                            cd ${env.DEPLOY_PATH}
                            ls -dt ${env.FILE_NAME}-*-${env.ENVIRONMENT}-bk 2>/dev/null | tail -n +\$((${env.KEEP_BACKUPS} + 1)) | xargs -r sudo rm -rf
                            echo "🧹 Kept newest ${env.KEEP_BACKUPS} backups:"
                            ls -dt ${env.FILE_NAME}-*-${env.ENVIRONMENT}-bk 2>/dev/null
                        '
                    """
                }
            }
        }
    }

    post {
        always {
            cleanWs()
        }
        success {
            slackSend(
                channel: "${env.SLACK_CHANNEL}",
                color: 'good',
                message: "✅ SUCCESS: ${env.ENVIRONMENT?.toUpperCase()} deployment of ${env.JOB_NAME} #${env.BUILD_NUMBER}\n${env.BUILD_URL}"
            )
        }
        failure {
            slackSend(
                channel: "${env.SLACK_CHANNEL}",
                color: 'danger',
                message: "❌ FAILURE: ${env.ENVIRONMENT?.toUpperCase()} deployment of ${env.JOB_NAME} #${env.BUILD_NUMBER} (live site left on previous build)\n${env.BUILD_URL}"
            )
        }
        unstable {
            slackSend(
                channel: "${env.SLACK_CHANNEL}",
                color: 'warning',
                message: "⚠️ UNSTABLE: ${env.ENVIRONMENT?.toUpperCase()} deployment of ${env.JOB_NAME} #${env.BUILD_NUMBER}\n${env.BUILD_URL}"
            )
        }
    }
}
